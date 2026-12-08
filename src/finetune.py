"""Fine-tuning CNN untuk S2: jaringan, aturan layer yang dilatih, loop latih, simpan dan muat bobot.

Salinan dari bagian 6 notebook. Perbedaan: path, device, dan data menjadi parameter, tidak ada
variabel global notebook. `build_net` tidak mengunduh apa pun kecuali `weights_file` diberikan
(tanpa berkas bobot, jaringan berinisialisasi acak; berguna untuk uji kode).
"""
import gc
import time
import urllib.request
from pathlib import Path

import numpy as np
import timm
import torch
import torch.nn as nn
from PIL import Image
from sklearn.metrics import f1_score

from src.imgproc import WEIGHTS, ImgDS, get_transform

MODES = ['freeze', 'parsial', 'penuh']
FT_EPOCHS, FT_BS, FT_LR_BB, FT_LR_HEAD, FT_WD = 6, 64, 1e-4, 1e-3, 1e-4     # resep di notebook


def weight_file(name, cache_dir):
    """Berkas bobot pretrained ImageNet; diunduh ke cache_dir/weights bila belum ada."""
    w = Path(cache_dir) / 'weights' / Path(WEIGHTS[name]).name
    w.parent.mkdir(parents=True, exist_ok=True)
    if not w.exists():
        urllib.request.urlretrieve(WEIGHTS[name], w)
    return w


def build_net(name, k, weights_file=None, device='cpu'):
    """Backbone + head baru k kelas (head ImageNet 1000 kelas dibuang otomatis oleh timm)."""
    if weights_file is None:
        net = timm.create_model(name, pretrained=False, num_classes=k)
    else:
        net = timm.create_model(name, pretrained=True, num_classes=k,
                                pretrained_cfg_overlay=dict(file=str(weights_file)))
    return net.to(device)


def partial_prefixes(net, name):
    """Fine-tuning parsial: dua stage terakhir (ResNet: layer4) + head."""
    if name == 'resnet50':
        return ['layer4', 'fc']
    n = len(net.blocks)
    return [f'blocks.{n - 2}', f'blocks.{n - 1}', 'conv_head', 'bn2', 'norm_head', 'classifier']


def set_trainable(net, name, mode):
    """Atur parameter yang dilatih untuk mode 'parsial' atau 'penuh'. Head selalu ikut dilatih."""
    if mode not in ('parsial', 'penuh'):
        raise ValueError("mode fine-tuning harus 'parsial' atau 'penuh' ('freeze' tidak memakai jaringan ini)")
    for p in net.parameters():
        p.requires_grad = (mode == 'penuh')
    if mode == 'parsial':
        pref = partial_prefixes(net, name)
        for n, p in net.named_parameters():
            p.requires_grad = any(n == q or n.startswith(q + '.') for q in pref)
    for p in net.get_classifier().parameters():
        p.requires_grad = True


def train_mode(net):
    """Mode latih, tetapi BatchNorm pada layer beku tetap eval agar statistiknya tidak berubah."""
    net.train()
    for m in net.modules():
        if isinstance(m, nn.modules.batchnorm._BatchNorm) and not any(p.requires_grad for p in m.parameters(recurse=False)):
            m.eval()


def count_trainable_m(net):
    """Jumlah parameter yang dilatih, dalam juta (dua desimal, seperti kolom param_dilatih_juta)."""
    return round(sum(p.numel() for p in net.parameters() if p.requires_grad) / 1e6, 2)


class LblDS(torch.utils.data.Dataset):
    """Citra + label dari daftar nama file di dalam img_dir."""

    def __init__(self, files, labels, tf, img_dir):
        self.files, self.labels, self.tf, self.img_dir = list(files), list(labels), tf, Path(img_dir)

    def __len__(self):
        return len(self.files)

    def __getitem__(self, i):
        return self.tf(Image.open(self.img_dir / self.files[i]).convert('RGB')), int(self.labels[i])


@torch.no_grad()
def predict_net(net, files, img_dir, device='cpu', amp=False, num_workers=0, batch_size=128):
    """Probabilitas softmax (n, k) untuk daftar file, tanpa augmentasi."""
    device = torch.device(device)
    dl = torch.utils.data.DataLoader(ImgDS(files, get_transform('A_tanpa_aug'), img_dir),
                                     batch_size=batch_size, num_workers=num_workers)
    net.eval()
    out = []
    for x in dl:
        with torch.amp.autocast(device.type, enabled=amp):
            out.append(torch.softmax(net(x.to(device)).float(), 1).cpu().numpy())
    return np.concatenate(out)


def _scaler(device, amp):
    if hasattr(torch.amp, 'GradScaler'):
        return torch.amp.GradScaler(device.type, enabled=amp)
    return torch.cuda.amp.GradScaler(enabled=amp)          # torch < 2.3


def finetune(name, mode, files, labels, k, img_dir, aug='A_tanpa_aug', device='cpu', weights_file=None,
             epochs=FT_EPOCHS, batch_size=FT_BS, num_workers=0, amp=False, seed=42, val=None, log=print):
    """Latih jaringan dengan fine-tuning parsial atau penuh. Mengembalikan (net, kurva_belajar).

    Resep sama dengan notebook: AdamW (lr backbone 1e-4, lr head 1e-3, weight decay 1e-4), jadwal
    one-cycle, augmentasi online, epoch terakhir yang dipakai (epoch TIDAK dipilih dari validasi).
    val: (files, labels) opsional, hanya untuk memantau F1 tiap epoch.
    """
    device = torch.device(device)
    torch.manual_seed(seed)
    net = build_net(name, k, weights_file, device)
    set_trainable(net, name, mode)
    head_ids = {id(p) for p in net.get_classifier().parameters()}
    bb = [p for p in net.parameters() if p.requires_grad and id(p) not in head_ids]
    hd = [p for p in net.parameters() if id(p) in head_ids]
    groups = [{'params': hd, 'lr': FT_LR_HEAD}] + ([{'params': bb, 'lr': FT_LR_BB}] if bb else [])
    opt = torch.optim.AdamW(groups, weight_decay=FT_WD)
    dl = torch.utils.data.DataLoader(LblDS(files, labels, get_transform(aug), img_dir), batch_size=batch_size,
                                     shuffle=True, drop_last=True, num_workers=num_workers,
                                     persistent_workers=num_workers > 0, generator=torch.Generator().manual_seed(seed))
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=[g['lr'] for g in groups],
                                                total_steps=epochs * len(dl), pct_start=.15)
    scaler = _scaler(device, amp)
    curve = []
    for ep in range(epochs):
        train_mode(net)
        tl, n, t0 = 0., 0, time.time()
        for x, y in dl:
            x, y = x.to(device, non_blocking=True), y.to(device, non_blocking=True)
            with torch.amp.autocast(device.type, enabled=amp):
                loss = nn.functional.cross_entropy(net(x), y)
            opt.zero_grad(set_to_none=True)
            scaler.scale(loss).backward()
            scaler.step(opt)
            scaler.update()
            sched.step()
            tl += loss.item() * len(y)
            n += len(y)
        row = {'epoch': ep + 1, 'loss_train': tl / n, 'detik': round(time.time() - t0, 1)}
        if val is not None:
            pv = predict_net(net, val[0], img_dir, device, amp, num_workers)
            row['f1_val'] = float(f1_score(val[1], pv.argmax(1), average='macro'))   # hanya dipantau
        curve.append(row)
        log(f'    {name} {mode} epoch {ep + 1}/{epochs} | loss {row["loss_train"]:.3f}' +
            (f' | F1 val {row["f1_val"]:.4f}' if 'f1_val' in row else ''))
    gc.collect()
    return net, curve


def save_weights(net, path):
    """Simpan state_dict. Mengembalikan ukuran berkas dalam MB."""
    torch.save(net.state_dict(), path)
    return round(Path(path).stat().st_size / 1e6, 1)


def load_finetuned(name, path, k, device='cpu'):
    """Muat bobot hasil fine-tuning ke jaringan baru (tanpa mengunduh bobot ImageNet), mode eval."""
    net = timm.create_model(name, pretrained=False, num_classes=k)
    net.load_state_dict(torch.load(path, map_location='cpu'))
    return net.eval().to(device)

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

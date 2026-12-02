"""Praproses citra RSICD dan ekstraksi fitur CNN.

Salinan dari bagian "4. Fungsi model citra" pada notebooks/rsicd-data-mining.ipynb.
Path dan device dijadikan parameter supaya bisa dipakai juga oleh aplikasi.
"""
import random
import urllib.request
from pathlib import Path

import numpy as np
import timm
import torch
from PIL import Image
from torchvision import transforms as T

MEAN, STD = (0.485, 0.456, 0.406), (0.229, 0.224, 0.225)   # statistik ImageNet


class RandomRot90:
    """Putar citra 0, 90, 180, atau 270 derajat secara acak."""

    def __call__(self, img):
        k = random.randint(0, 3)
        return img.rotate(90 * k) if k else img


AUG_LEVELS = {'A_tanpa_aug': 'resize + normalisasi saja',
              'B_flip': 'flip horizontal & vertikal',
              'C_geometri': 'flip + rotasi 90/180/270 + random resized crop',
              'D_lengkap': 'C + perubahan brightness/contrast'}


def get_transform(aug='A_tanpa_aug'):
    """Transform torchvision untuk satu level augmentasi (A tanpa augmentasi)."""
    tail = [T.ToTensor(), T.Normalize(MEAN, STD)]
    if aug == 'A_tanpa_aug':
        return T.Compose([T.Resize((224, 224))] + tail)
    ops = [T.RandomHorizontalFlip(), T.RandomVerticalFlip()]
    ops = ([T.RandomResizedCrop(224, scale=(.75, 1)), RandomRot90()] if aug in ('C_geometri', 'D_lengkap')
           else [T.Resize((224, 224))]) + ops
    if aug == 'D_lengkap':
        ops.append(T.ColorJitter(brightness=.2, contrast=.2))
    return T.Compose(ops + tail)


class ImgDS(torch.utils.data.Dataset):
    """Dataset citra dari daftar nama file di dalam img_dir."""

    def __init__(self, files, tf, img_dir):
        self.files, self.tf, self.img_dir = list(files), tf, Path(img_dir)

    def __len__(self):
        return len(self.files)

    def __getitem__(self, i):
        return self.tf(Image.open(self.img_dir / self.files[i]).convert('RGB'))


WEIGHTS = {
    'resnet50': 'https://github.com/huggingface/pytorch-image-models/releases/download/v0.1-rsb-weights/resnet50_a1_0-14fe96d1.pth',
    'efficientnet_b0': 'https://github.com/rwightman/pytorch-image-models/releases/download/v0.1-weights/efficientnet_b0_ra-3dd342df.pth',
    'mobilenetv3_large_100': 'https://github.com/rwightman/pytorch-image-models/releases/download/v0.1-weights/mobilenetv3_large_100_ra-f55367f5.pth',
}


def load_backbone(name, cache_dir, device='cpu', pretrained=True, url=None):
    """Muat backbone timm tanpa classifier (num_classes=0) dalam mode eval."""
    if pretrained:
        url = url or WEIGHTS[name]
        w = Path(cache_dir) / 'weights' / Path(url).name
        w.parent.mkdir(parents=True, exist_ok=True)
        if not w.exists():
            urllib.request.urlretrieve(url, w)
        m = timm.create_model(name, pretrained=True, num_classes=0, pretrained_cfg_overlay=dict(file=str(w)))
    else:   # untuk uji kode tanpa mengunduh bobot
        m = timm.create_model(name, pretrained=False, num_classes=0)
    return m.eval().to(device)


@torch.no_grad()
def extract_features(model, loader, device='cpu'):
    """Fitur untuk seluruh DataLoader, bentuk (n, D)."""
    out = [model(x.to(device)).float().cpu().numpy() for x in loader]
    return np.concatenate(out).astype(np.float32)


@torch.no_grad()
def image_to_feature(model, img, device='cpu'):
    """Fitur satu citra PIL tanpa augmentasi, bentuk (1, D)."""
    x = get_transform('A_tanpa_aug')(img.convert('RGB')).unsqueeze(0).to(device)
    return model(x).float().cpu().numpy().astype(np.float32)

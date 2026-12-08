"""Jalur prediksi satu citra untuk aplikasi: citra, caption retrieval, lalu ensemble.

Dua konfigurasi:
- final_config.json (resmi, dipilih lewat CV bersarang): citra = backbone beku + Logistic Regression.
- final_config_2a.json (alternatif eksploratif): citra = MobileNetV3 fine-tuning parsial. Backbone beku
  tetap dipakai, tetapi hanya untuk mengekstrak fitur pencarian caption (retrieval).
"""
import json
import warnings
from dataclasses import dataclass
from pathlib import Path

import joblib
import numpy as np
import torch

from src.ensemble import combine
from src.imgmodel import load_head
from src.imgproc import get_transform, image_to_feature, load_backbone
from src.retrieval import load_bank, retrieve, retrieved_captions
from src.textmodels import predict_text_proba
from src.textproc import LEMMA
from src.utils import full_proba


@dataclass
class Artifacts:
    cfg: dict
    backbone: object          # backbone beku: fitur untuk retrieval (dan untuk head pada konfigurasi resmi)
    img_head: object          # Logistic Regression (konfigurasi resmi); None pada konfigurasi 2a
    text_model: object
    meta: object
    bank_emb: np.ndarray
    bank_caps: list
    device: str = 'cpu'
    img_net: object = None    # jaringan fine-tuning (konfigurasi 2a); None pada konfigurasi resmi

    @property
    def classes(self):
        return self.cfg['classes']


def _load_finetuned(spec, models_dir, k, device):
    """Bangun jaringan tanpa mengunduh bobot ImageNet, lalu muat bobot hasil fine-tuning."""
    import timm
    net = timm.create_model(spec['backbone'], pretrained=False, num_classes=k)
    net.load_state_dict(torch.load(Path(models_dir) / spec['weights_file'], map_location='cpu'))
    return net.eval().to(device)


@torch.no_grad()
def _net_proba(net, img, device):
    """Probabilitas softmax (1, k) dari jaringan fine-tuning untuk satu citra PIL."""
    x = get_transform('A_tanpa_aug')(img.convert('RGB')).unsqueeze(0).to(device)
    return torch.softmax(net(x).float(), 1).cpu().numpy()


def load_artifacts(models_dir, cache_dir='cache', device='cpu', pretrained=True, config='final_config.json'):
    """Muat semua file final_* dari models_dir. `config` memilih konfigurasi (resmi atau 2a)."""
    models_dir = Path(models_dir)
    cfg = json.loads((models_dir / config).read_text(encoding='utf-8'))
    if cfg.get('lemmatizer') != LEMMA:
        warnings.warn(f"lemmatizer saat latih '{cfg.get('lemmatizer')}' berbeda dengan sekarang '{LEMMA}'; "
                      'hasil teks bisa sedikit berbeda dari notebook.')
    alt = 'image_model' in cfg                       # konfigurasi 2a
    ret = cfg['retrieval'] if alt else cfg
    backbone = load_backbone(ret['backbone'], cache_dir, device, pretrained=pretrained, url=ret.get('backbone_url'))
    meta = joblib.load(models_dir / 'final_meta.joblib') if cfg['method'] == 'E_stacking' else None
    bank_emb, bank_caps = load_bank(models_dir / (ret['bank_file'] if alt else 'final_retrieval_bank.npz'))
    text_model = joblib.load(models_dir / cfg.get('text_file', 'final_text.joblib'))
    if alt:
        img_head = None
        img_net = _load_finetuned(cfg['image_model'], models_dir, len(cfg['classes']), device)
    else:
        img_head, img_net = load_head(models_dir / 'final_image_head.joblib'), None
    return Artifacts(cfg, backbone, img_head, text_model, meta, bank_emb, bank_caps, device, img_net)


def predict(img, art, n_caps=3):
    """Prediksi satu citra PIL. Mengembalikan probabilitas final, probabilitas tiap modalitas, dan caption retrieval."""
    k = len(art.classes)
    feat = image_to_feature(art.backbone, img, art.device)             # fitur backbone beku: untuk retrieval
    if art.img_net is not None:                                        # konfigurasi 2a: probabilitas dari model parsial
        p_img = _net_proba(art.img_net, img, art.device)
    else:
        p_img = full_proba(art.img_head, feat, k)
    caps = retrieved_captions(retrieve(feat, art.bank_emb, k=n_caps), art.bank_caps)[0]
    p_txt = predict_text_proba(art.text_model, [caps], k, art.cfg['text_level'])
    p = combine(art.cfg['method'], p_img, p_txt, art.cfg.get('w_img'), art.meta)
    return {'p_final': p[0], 'p_img': p_img[0], 'p_txt': p_txt[0], 'captions': caps}


def top_k(p, classes, k=3):
    """k kelas dengan probabilitas tertinggi: daftar (nama kelas, probabilitas)."""
    order = np.argsort(-np.asarray(p))[:k]
    return [(classes[i], float(p[i])) for i in order]

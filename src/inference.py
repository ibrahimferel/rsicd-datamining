"""Jalur prediksi satu citra untuk aplikasi: citra, caption retrieval, lalu ensemble."""
import json
import warnings
from dataclasses import dataclass
from pathlib import Path

import joblib
import numpy as np

from src.ensemble import combine
from src.imgmodel import load_head
from src.imgproc import image_to_feature, load_backbone
from src.retrieval import load_bank, retrieve, retrieved_captions
from src.textmodels import predict_text_proba
from src.textproc import LEMMA
from src.utils import full_proba


@dataclass
class Artifacts:
    cfg: dict
    backbone: object
    img_head: object
    text_model: object
    meta: object
    bank_emb: np.ndarray
    bank_caps: list
    device: str = 'cpu'

    @property
    def classes(self):
        return self.cfg['classes']


def load_artifacts(models_dir, cache_dir='cache', device='cpu', pretrained=True):
    """Muat semua file final_* dari models_dir dan backbone CNN."""
    models_dir = Path(models_dir)
    cfg = json.loads((models_dir / 'final_config.json').read_text(encoding='utf-8'))
    if cfg.get('lemmatizer') != LEMMA:
        warnings.warn(f"lemmatizer saat latih '{cfg.get('lemmatizer')}' berbeda dengan sekarang '{LEMMA}'; "
                      'hasil teks bisa sedikit berbeda dari notebook.')
    backbone = load_backbone(cfg['backbone'], cache_dir, device, pretrained=pretrained, url=cfg.get('backbone_url'))
    meta = joblib.load(models_dir / 'final_meta.joblib') if cfg['method'] == 'E_stacking' else None
    bank_emb, bank_caps = load_bank(models_dir / 'final_retrieval_bank.npz')
    return Artifacts(cfg, backbone, load_head(models_dir / 'final_image_head.joblib'),
                     joblib.load(models_dir / 'final_text.joblib'), meta, bank_emb, bank_caps, device)


def predict(img, art, n_caps=3):
    """Prediksi satu citra PIL. Mengembalikan probabilitas final, probabilitas tiap modalitas, dan caption retrieval."""
    k = len(art.classes)
    feat = image_to_feature(art.backbone, img, art.device)
    p_img = full_proba(art.img_head, feat, k)
    caps = retrieved_captions(retrieve(feat, art.bank_emb, k=n_caps), art.bank_caps)[0]
    p_txt = predict_text_proba(art.text_model, [caps], k, art.cfg['text_level'])
    p = combine(art.cfg['method'], p_img, p_txt, art.cfg.get('w_img'), art.meta)
    return {'p_final': p[0], 'p_img': p_img[0], 'p_txt': p_txt[0], 'captions': caps}


def top_k(p, classes, k=3):
    """k kelas dengan probabilitas tertinggi: daftar (nama kelas, probabilitas)."""
    order = np.argsort(-np.asarray(p))[:k]
    return [(classes[i], float(p[i])) for i in order]

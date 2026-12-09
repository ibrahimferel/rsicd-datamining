"""Jalankan API di komputer sendiri (tanpa Modal) untuk uji awal dan untuk mengembangkan frontend.

    pip install -r requirements-api.txt
    RSICD_CONFIG=final_config_2a.json uvicorn modal_app.local:app --port 8000

Opsional: API_TOKEN=rahasia untuk mewajibkan header Authorization: Bearer rahasia.
"""
import os
from pathlib import Path

from modal_app.api import build_app
from src.inference import load_artifacts

ROOT = Path(__file__).resolve().parent.parent
CONFIG = os.environ.get('RSICD_CONFIG', 'final_config_2a.json')
art = load_artifacts(ROOT / 'models', cache_dir=ROOT / 'cache', device='cpu', pretrained=True, config=CONFIG)
app = build_app(art, token=os.environ.get('API_TOKEN') or None, model_version=f'local:{CONFIG}')

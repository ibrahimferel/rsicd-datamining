"""API model final di Modal.

Dari akar repo:
    modal serve  modal_app/serve.py     # uji sementara (URL sementara, berhenti saat Ctrl+C)
    modal deploy modal_app/serve.py     # deploy tetap

Sebelum deploy, buat token (sekali saja):
    modal secret create rsicd-api-token API_TOKEN=<isi-token-acak>

File model dibaca dari folder models/ di repo dan dimasukkan ke image saat deploy.
"""
import json
from pathlib import Path

import modal

ROOT = Path(__file__).resolve().parent.parent
CONFIG = 'final_config_2a.json'
MODEL_VERSION = '2a-2026-12'
_cfg_file = ROOT / 'models' / CONFIG
# URL bobot backbone beku (untuk retrieval); diunduh saat build image. Di dalam container berkas ini tidak ada (tidak perlu).
BACKBONE_URL = json.loads(_cfg_file.read_text(encoding='utf-8'))['retrieval']['backbone_url'] if _cfg_file.exists() else ''

# Versi library disamakan dengan yang dipakai saat model dilatih (final_config.json) dan dengan uji lokal.
image = (
    modal.Image.debian_slim(python_version='3.11')
    .pip_install('torch==2.8.0', 'torchvision==0.23.0', index_url='https://download.pytorch.org/whl/cpu')
    .pip_install('timm==1.0.30', 'scikit-learn==1.6.1', 'numpy<2.1', 'pandas', 'joblib', 'pillow', 'nltk',
                 'fastapi[standard]')
    .run_commands('python -m nltk.downloader -d /usr/share/nltk_data wordnet omw-1.4')
    .run_commands(f'mkdir -p /cache/weights && python -c "import urllib.request as u; '
                  f"u.urlretrieve('{BACKBONE_URL}', '/cache/weights/{Path(BACKBONE_URL).name}')\"")
    .add_local_python_source('src', 'modal_app')
    .add_local_dir(str(ROOT / 'models'), '/models', ignore=['README.md'])
)

app = modal.App('rsicd-api')

with image.imports():
    from modal_app.api import build_app
    from src.inference import load_artifacts


@app.cls(
    image=image,
    cpu=2.0,
    memory=2048,
    scaledown_window=300,        # detik container dibiarkan hidup setelah permintaan terakhir (kompromi cold start vs biaya)
    max_containers=2,            # batas keras jumlah container: membatasi biaya bila ada lonjakan
    secrets=[modal.Secret.from_name('rsicd-api-token')],
)
class Service:
    @modal.enter()
    def load(self):
        import os
        art = load_artifacts('/models', cache_dir='/cache', device='cpu', pretrained=True, config=CONFIG)
        self.app = build_app(art, token=os.environ['API_TOKEN'], model_version=MODEL_VERSION)

    @modal.asgi_app()
    def web(self):
        return self.app

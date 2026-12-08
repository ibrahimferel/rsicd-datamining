import numpy as np
import pytest

pytest.importorskip('torch')
pytest.importorskip('timm')

import torch

from src.finetune import (build_net, count_trainable_m, load_finetuned, partial_prefixes, save_weights,
                          set_trainable, train_mode)

K = 31      # jumlah kelas di notebook


@pytest.mark.parametrize('name, parsial, penuh', [('resnet50', 15.03, 23.57),
                                                  ('efficientnet_b0', 3.20, 4.05),
                                                  ('mobilenetv3_large_100', 3.45, 4.24)])
def test_jumlah_parameter_dilatih_sama_dengan_notebook(name, parsial, penuh):
    # angka dari kolom param_dilatih_juta pada tabel biaya S2 di notebook
    net = build_net(name, K)
    set_trainable(net, name, 'parsial')
    assert count_trainable_m(net) == parsial
    set_trainable(net, name, 'penuh')
    assert count_trainable_m(net) == penuh


def test_prefix_parsial():
    assert partial_prefixes(None, 'resnet50') == ['layer4', 'fc']
    net = build_net('mobilenetv3_large_100', 3)
    assert partial_prefixes(net, 'mobilenetv3_large_100')[:2] == ['blocks.5', 'blocks.6']


def test_parsial_membekukan_layer_awal_tetapi_head_ikut_dilatih():
    net = build_net('mobilenetv3_large_100', 3)
    set_trainable(net, 'mobilenetv3_large_100', 'parsial')
    flags = {n: p.requires_grad for n, p in net.named_parameters()}
    assert not flags['conv_stem.weight'] and not any(v for n, v in flags.items() if n.startswith('blocks.0.'))
    assert all(v for n, v in flags.items() if n.startswith('blocks.6.'))
    assert all(p.requires_grad for p in net.get_classifier().parameters())


def test_mode_freeze_ditolak():
    net = build_net('mobilenetv3_large_100', 3)
    with pytest.raises(ValueError):
        set_trainable(net, 'mobilenetv3_large_100', 'freeze')


def test_batchnorm_layer_beku_tetap_eval_saat_latih():
    net = build_net('mobilenetv3_large_100', 3)
    set_trainable(net, 'mobilenetv3_large_100', 'parsial')
    train_mode(net)
    assert not net.bn1.training                      # BatchNorm stem: beku -> eval
    assert net.blocks[6][0].bn1.training             # blok terakhir: ikut dilatih -> train


def test_simpan_dan_muat_bobot_memberi_keluaran_sama(tmp_path):
    net = build_net('mobilenetv3_large_100', 3).eval()
    ukuran = save_weights(net, tmp_path / 'w.pt')
    assert ukuran > 1
    net2 = load_finetuned('mobilenetv3_large_100', tmp_path / 'w.pt', 3)
    x = torch.randn(2, 3, 224, 224)
    with torch.no_grad():
        assert torch.allclose(net(x), net2(x), atol=1e-6)
    assert not net2.training


def test_finetune_kecil_hanya_mengubah_layer_yang_dilatih(tmp_path):
    from PIL import Image
    from src.finetune import finetune
    rng = np.random.default_rng(0)
    files, labels = [], []
    for i in range(12):
        Image.fromarray(rng.integers(0, 255, (64, 64, 3), dtype=np.uint8)).save(tmp_path / f'{i}.png')
        files.append(f'{i}.png')
        labels.append(i % 3)
    ref = build_net('mobilenetv3_large_100', 3)
    torch.manual_seed(42)
    net, curve = finetune('mobilenetv3_large_100', 'parsial', files, labels, 3, tmp_path, epochs=1, batch_size=4,
                          val=(files, labels), log=lambda *_: None)
    assert len(curve) == 1 and 'f1_val' in curve[0] and np.isfinite(curve[0]['loss_train'])
    assert net.get_classifier().weight.requires_grad
    assert not net.conv_stem.weight.requires_grad                 # layer awal tetap beku

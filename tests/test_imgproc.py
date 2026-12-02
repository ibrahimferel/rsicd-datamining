import pytest

pytest.importorskip('torch')
pytest.importorskip('torchvision')

from PIL import Image

from src.imgproc import AUG_LEVELS, get_transform


def test_semua_level_menghasilkan_tensor_3x224x224():
    img = Image.new('RGB', (224, 224), (30, 120, 60))
    for aug in AUG_LEVELS:
        assert tuple(get_transform(aug)(img).shape) == (3, 224, 224)


def test_tanpa_augmentasi_deterministik():
    img = Image.effect_noise((224, 224), 40).convert('RGB')
    tf = get_transform('A_tanpa_aug')
    assert (tf(img) == tf(img)).all()


def test_citra_ukuran_lain_di_resize_ke_224():
    img = Image.new('RGB', (600, 400))
    assert tuple(get_transform('A_tanpa_aug')(img).shape) == (3, 224, 224)

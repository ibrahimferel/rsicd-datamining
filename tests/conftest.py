import sys
from pathlib import Path

# supaya `from src... import ...` bekerja saat pytest dijalankan dari folder mana pun
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

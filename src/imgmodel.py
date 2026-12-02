"""Classifier citra: StandardScaler + Logistic Regression di atas fitur CNN."""
import joblib
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

from src.utils import full_proba


def train_head(X, y, C=0.5):
    return make_pipeline(StandardScaler(), LogisticRegression(max_iter=2000, C=C)).fit(X, y)


def save_head(head, path):
    joblib.dump(head, path)


def load_head(path):
    return joblib.load(path)


def predict_image_proba(head, feats, k):
    """Probabilitas k kelas dari fitur citra, bentuk (n, k)."""
    return full_proba(head, feats, k)

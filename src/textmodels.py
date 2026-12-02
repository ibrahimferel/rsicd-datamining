"""Model teks: TF-IDF (unigram + bigram) dengan classifier klasik."""
from sklearn.calibration import CalibratedClassifierCV
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline
from sklearn.svm import LinearSVC

from src.textproc import preprocess
from src.utils import full_proba


def tfidf_model(clf='lr'):
    """Pipeline TF-IDF + classifier. clf: 'lr', 'nb', atau 'svm' (dikalibrasi agar punya probabilitas)."""
    est = {'lr': LogisticRegression(max_iter=3000, C=10), 'nb': MultinomialNB(alpha=.1),
           'svm': CalibratedClassifierCV(LinearSVC(C=1), cv=3)}[clf]
    return make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2, sublinear_tf=True), est)

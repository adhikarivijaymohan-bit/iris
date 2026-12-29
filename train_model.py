from pathlib import Path

import joblib
import pandas as pd
from sklearn.datasets import load_iris
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler

iris = load_iris()
FEATURE_NAMES = list(iris.feature_names)
SPECIES_NAMES = [f"Iris {name.title()}" for name in iris.target_names]
FEATURE_RANGES = {
    name: (float(iris.data[:, index].min()), float(iris.data[:, index].max()))
    for index, name in enumerate(FEATURE_NAMES)
}


def train_and_save_model(model_path: Path) -> Pipeline:
    """Train the Iris classifier and save the fitted preprocessing pipeline."""
    features = pd.DataFrame(iris.data, columns=FEATURE_NAMES)
    pipeline = Pipeline(
        [
            ("scaler", StandardScaler()),
            ("regression", LogisticRegression(max_iter=500, random_state=42)),
        ]
    )
    pipeline.fit(features, iris.target)
    joblib.dump(pipeline, model_path)
    return pipeline

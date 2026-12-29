from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel, Field

from train_model import FEATURE_NAMES, FEATURE_RANGES, SPECIES_NAMES, train_and_save_model

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "iris_model.joblib"

app = FastAPI(
    title="IRIS Flower Prediction",
    description="Predict an Iris species from its sepal and petal measurements.",
    version="1.0.0",
)

if MODEL_PATH.exists():
    model = joblib.load(MODEL_PATH)
else:
    model = train_and_save_model(MODEL_PATH)

app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static",
)
templates = Jinja2Templates(directory=BASE_DIR / "templates")


class FlowerInput(BaseModel):
    sepal_length: float = Field(gt=0, allow_inf_nan=False, description="Sepal length in centimeters")
    sepal_width: float = Field(gt=0, allow_inf_nan=False, description="Sepal width in centimeters")
    petal_length: float = Field(gt=0, allow_inf_nan=False, description="Petal length in centimeters")
    petal_width: float = Field(gt=0, allow_inf_nan=False, description="Petal width in centimeters")


class PredictionResponse(BaseModel):
    flower: str
    confidence: float
    probabilities: dict[str, float]
    not_applicable_percentage: float


@app.get("/", name="home")
def home(request: Request):
    field_names = ("sepal_length", "sepal_width", "petal_length", "petal_width")
    feature_ranges = {
        field_name: FEATURE_RANGES[feature_name]
        for field_name, feature_name in zip(field_names, FEATURE_NAMES)
    }
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={"feature_ranges": feature_ranges},
    )


@app.post("/predict", response_model=PredictionResponse)
def predict(data: FlowerInput) -> PredictionResponse:
    values = [
        data.sepal_length,
        data.sepal_width,
        data.petal_length,
        data.petal_width,
    ]
    out_of_range_count = sum(
        value < FEATURE_RANGES[name][0] or value > FEATURE_RANGES[name][1]
        for name, value in zip(FEATURE_NAMES, values)
    )

    features = pd.DataFrame([values], columns=FEATURE_NAMES)

    predicted_class = int(model.predict(features)[0])
    class_probabilities = model.predict_proba(features)[0]
    probabilities = {
        SPECIES_NAMES[index]: round(float(class_probabilities[index]) * 100, 2)
        for index in range(len(SPECIES_NAMES))
    }

    return PredictionResponse(
        flower=SPECIES_NAMES[predicted_class],
        confidence=probabilities[SPECIES_NAMES[predicted_class]],
        probabilities=probabilities,
        not_applicable_percentage=round(out_of_range_count / len(values) * 100, 2),
    )


@app.get("/api")
def api_home() -> dict[str, str]:
    return {"message": "IRIS Flower Prediction API", "status": "running"}


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}

# IRIS Flower Prediction

A FastAPI web app that predicts an Iris species from sepal and petal measurements.
The first application start trains the classifier from scikit-learn's Iris dataset
and saves it as `iris_model.joblib`; later starts load that saved pipeline.

## Run locally on Windows

```powershell
.\api\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000) for the web form or
[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for the interactive API.

The `POST /predict` endpoint accepts four numeric fields: `sepal_length`,
`sepal_width`, `petal_length`, and `petal_width` (each greater than 0 and at most
10 cm). It returns the predicted species, confidence, and probabilities for all
three Iris species.

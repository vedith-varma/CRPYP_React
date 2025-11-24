# === BACKEND (FastAPI) ===
# File: backend/main.py

from fastapi import FastAPI
from pydantic import BaseModel
import joblib
import pandas as pd
import numpy as np
import os
from fastapi.middleware.cors import CORSMiddleware
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Reassemble Pickle Parts
def reassemble_pickle(parts_dir, base_filename, output_filename="crop_classifier.pkl"):
    part_files = sorted([
        os.path.join(parts_dir, f)
        for f in os.listdir(parts_dir)
        if f.startswith(base_filename)
    ])
    with open(output_filename, 'wb') as output_file:
        for part in part_files:
            with open(part, 'rb') as pf:
                output_file.write(pf.read())
    return output_filename

# Reassemble and Load Models
reassemble_pickle(".", "crop_classifier.pkl_part")
crop_classifier = joblib.load("crop_classifier.pkl")
yield_predictor = joblib.load("yield_predictor.pkl")
scaler = joblib.load("scaler.pkl")
label_encoders = joblib.load("label_encoders.pkl")
crop_yield_data = pd.read_csv("crop_yield.csv")

# Request schema
class InputData(BaseModel):
    state: str
    cropYear: int
    season: str
    area: float
    rainfall: float
    fertilizer: float
    pesticide: float

@app.post("/predict")
def predict(data: InputData):
    encoded_state = label_encoders["State"].transform([data.state])[0]
    encoded_season = label_encoders["Season"].transform([data.season])[0]
    features = [encoded_state, data.cropYear, encoded_season, data.area, data.rainfall, data.fertilizer, data.pesticide]

    best_crop_encoded = crop_classifier.predict([features])[0]
    best_crop = label_encoders["Crop"].inverse_transform([best_crop_encoded])[0]

    yield_features = features + [best_crop_encoded]
    scaled_features = scaler.transform([yield_features])
    predicted_yield = yield_predictor.predict(scaled_features)[0]
    predicted_production = predicted_yield * data.area

    return {
        "best_crop": best_crop,
        "predicted_yield": predicted_yield,
        "predicted_production": predicted_production
    }

@app.get("/states")
def get_states():
    return list(label_encoders["State"].classes_)

@app.get("/seasons")
def get_seasons():
    return list(label_encoders["Season"].classes_)

@app.get("/history")
def get_history(state: str, crop: str):
    current_year = 2023
    last_25_years = list(range(current_year - 25, current_year))
    state_data = crop_yield_data[(crop_yield_data['State'] == state) &
                                  (crop_yield_data['Crop_Year'].isin(last_25_years)) &
                                  (crop_yield_data['Crop'] == crop)]
    history = state_data[['Crop_Year', 'Yield']].sort_values('Crop_Year').to_dict(orient="records")
    return history

import pandas as pd
from sklearn.model_selection import train_test_split, GridSearchCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVR
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import mean_squared_error, accuracy_score
import joblib


data = pd.read_csv("crop_yield.csv")


label_encoders = {}
categorical_columns = ["State", "Crop", "Season"]

for col in categorical_columns:
    label_encoders[col] = LabelEncoder()
    data[col] = label_encoders[col].fit_transform(data[col].astype(str))


X_crop = data[['State', 'Crop_Year', 'Season', 'Area', 'Annual_Rainfall', 'Fertilizer', 'Pesticide']]
y_crop = data['Crop']


X_crop_train, X_crop_test, y_crop_train, y_crop_test = train_test_split(X_crop, y_crop, test_size=0.2, random_state=42)


crop_classifier = RandomForestClassifier(random_state=42, n_estimators=100)
crop_classifier.fit(X_crop_train, y_crop_train)


X_yield = X_crop.copy()
X_yield['Crop'] = y_crop
y_yield = data['Yield']


X_yield_train, X_yield_test, y_yield_train, y_yield_test = train_test_split(X_yield, y_yield, test_size=0.2, random_state=42)

scaler = StandardScaler()
X_yield_train_scaled = scaler.fit_transform(X_yield_train)
X_yield_test_scaled = scaler.transform(X_yield_test)

param_grid = {
    'C': [0.1, 1, 10],
    'gamma': ['scale', 'auto', 0.1, 1],
    'kernel': ['rbf', 'linear']
}

svm_model = SVR()
grid_search = GridSearchCV(svm_model, param_grid, cv=5, n_jobs=-1, scoring='neg_mean_squared_error')
grid_search.fit(X_yield_train_scaled, y_yield_train)

best_svm_model = grid_search.best_estimator_

joblib.dump(crop_classifier, "crop_classifier.pkl")
joblib.dump(best_svm_model, "yield_predictor.pkl")
joblib.dump(scaler, "scaler.pkl")
joblib.dump(label_encoders, "label_encoders.pkl")

print("Models and encoders saved successfully!")

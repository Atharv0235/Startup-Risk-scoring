import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.metrics import mean_absolute_error
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler


df = pd.read_csv("data/processed/financial_features.csv")


df["stage_encoded"] = df["stage"].map({
    "Seed": 0,
    "Series A": 1,
    "Series B": 2
})

X=df[
    ["monthly_burn", "runway_months", "burn_volatility", "mrr_growth_rate","stage_encoded"]
]

y = df["risk_label"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42,stratify=y
)

scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)

model = LogisticRegression( max_iter=1000,
    class_weight="balanced")
model.fit(X_train, y_train)
y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

def get_financial_risk(model, X_sample):
    """
    Returns financial risk probability (0–1)
    """
    return model.predict_proba(X_sample)[0][1]

importance = pd.DataFrame({
    "feature": X.columns,
    "coefficient": model.coef_[0]
}).sort_values(by="coefficient", ascending=False)

print("\nFeature impact on financial risk:")
print(importance)

import joblib

joblib.dump(model, "models/artifacts/financial_model.pkl")
joblib.dump(scaler, "models/artifacts/financial_scaler.pkl")

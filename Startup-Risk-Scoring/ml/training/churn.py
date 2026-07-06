import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.metrics import mean_absolute_error
from sklearn.ensemble import RandomForestRegressor

df = pd.read_csv("data/processed/churn_features.csv")


df.head()

df["churn_label"] = (df["churn_rate"] > 0.35).astype(int)

df["stage_encoded"] = df["stage"].map({
    "Seed": 0,
    "Series A": 1,
    "Series B": 2
})

X = df[
    ["pipeline_velocity", "deal_aging_score",
     "execution_velocity", "stage_encoded"]
]

y = df["churn_label"]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

model = LogisticRegression()
model.fit(X_train, y_train)

y_pred = model.predict(X_test)
print(classification_report(y_test, y_pred))

y_time = df["time_to_churn_months"]

X_train_t, X_test_t, y_train_t, y_test_t = train_test_split(
    X, y_time, test_size=0.2, random_state=42
)

time_model = RandomForestRegressor(
    n_estimators=100,
    random_state=42
)
time_model.fit(X_train_t, y_train_t)
y_pred_time = time_model.predict(X_test_t)
print("MAE:", mean_absolute_error(y_test_t, y_pred_time))

def get_churn_risk(model, X_sample):
    """
    Returns churn probability (0–1)
    """
    return model.predict_proba(X_sample)[0][1]


importance = pd.DataFrame({
    "feature": X.columns,
    "importance": time_model.feature_importances_
}).sort_values(by="importance", ascending=False)

importance

import joblib

joblib.dump(model, "models/artifacts/churn_model.pkl")
joblib.dump(time_model, "models/artifacts/churn_time_model.pkl")
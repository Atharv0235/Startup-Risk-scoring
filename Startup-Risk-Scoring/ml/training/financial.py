import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import pandas as pd
import numpy as np
import joblib
import warnings
warnings.filterwarnings("ignore")

from sklearn.model_selection import train_test_split, StratifiedKFold, RandomizedSearchCV, cross_val_score
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import (
    classification_report, confusion_matrix,
    accuracy_score, roc_auc_score,
    precision_recall_curve
)
from xgboost import XGBClassifier

# ─────────────────────────────────────────────
# 1. LOAD DATA
# ─────────────────────────────────────────────
df = pd.read_csv("data/processed/financial_features.csv")

# ─────────────────────────────────────────────
# 2. FEATURE ENGINEERING on top of new columns
# ─────────────────────────────────────────────
df["stage_encoded"] = df["stage"].map({"Seed": 0, "Series A": 1, "Series B": 2})

# Log-transform monthly_burn (right-skewed)
df["log_monthly_burn"] = np.log1p(df["monthly_burn"])

# Burn-to-runway ratio
df["burn_to_runway_ratio"] = df["monthly_burn"] / (df["runway_months"] + 1e-6)

# Capital efficiency: gross_margin relative to burn_multiple
df["capital_efficiency"] = df["gross_margin"] / (df["burn_multiple"] + 1e-6)

# Cash stress: low runway + high burn multiple = extreme stress
df["cash_stress"] = df["burn_multiple"] / (df["runway_months"] + 1e-6)

FEATURES = [
    "log_monthly_burn",
    "runway_months",
    "burn_volatility",
    "mrr_growth_rate",
    "gross_margin",
    "burn_multiple",
    "cac_payback_months",
    "revenue_concentration",
    "stage_encoded",
    "burn_to_runway_ratio",
    "capital_efficiency",
    "cash_stress",
]

X = df[FEATURES]
y = (df["risk_label"] == "High").astype(int)

print("=" * 60)
print("FINANCIAL MODEL - IMPROVED TRAINING v2")
print("=" * 60)
print(f"Dataset: {len(df)} samples | Features: {len(FEATURES)}")
print(f"Class distribution: High={y.sum()} ({y.mean()*100:.1f}%), Medium={len(y)-y.sum()} ({(1-y.mean())*100:.1f}%)")

# ─────────────────────────────────────────────
# 3. TRAIN / VAL / TEST SPLIT
# ─────────────────────────────────────────────
X_temp, X_test, y_temp, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
X_train, X_val, y_train, y_val = train_test_split(
    X_temp, y_temp, test_size=0.15, random_state=42, stratify=y_temp
)

# ─────────────────────────────────────────────
# 4. SCALE
# ─────────────────────────────────────────────
scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_val_scaled   = scaler.transform(X_val)
X_test_scaled  = scaler.transform(X_test)

# Real imbalance ratio for XGBoost
imbalance_ratio = int((y_train == 0).sum() / (y_train == 1).sum())
print(f"\nTraining on REAL data: High={y_train.sum()}, Medium={len(y_train)-y_train.sum()}")
print(f"Imbalance ratio: ~{imbalance_ratio}:1")

# ─────────────────────────────────────────────
# 5. MODEL COMPARISON + HYPERPARAMETER TUNING
# ─────────────────────────────────────────────
cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)

# Random Forest
rf_params = {
    "n_estimators": [100, 200, 300, 500],
    "max_depth": [4, 6, 8, 10, None],
    "min_samples_split": [2, 5, 10],
    "min_samples_leaf": [1, 2, 4],
    "max_features": ["sqrt", "log2"],
}
rf_search = RandomizedSearchCV(
    RandomForestClassifier(class_weight="balanced", random_state=42),
    rf_params, n_iter=25, cv=cv, scoring="roc_auc",
    n_jobs=-1, random_state=42, verbose=0
)
rf_search.fit(X_train_scaled, y_train)

# XGBoost
xgb_params = {
    "n_estimators": [100, 200, 300, 500],
    "max_depth": [3, 4, 5, 6],
    "learning_rate": [0.03, 0.05, 0.1, 0.2],
    "subsample": [0.7, 0.8, 1.0],
    "colsample_bytree": [0.7, 0.8, 1.0],
    "scale_pos_weight": [imbalance_ratio],
    "min_child_weight": [1, 3, 5],
}
xgb_search = RandomizedSearchCV(
    XGBClassifier(eval_metric="logloss", random_state=42, verbosity=0),
    xgb_params, n_iter=25, cv=cv, scoring="roc_auc",
    n_jobs=-1, random_state=42, verbose=0
)
xgb_search.fit(X_train_scaled, y_train)

# Gradient Boosting
gb_params = {
    "n_estimators": [100, 200, 300, 500],
    "max_depth": [3, 4, 5],
    "learning_rate": [0.03, 0.05, 0.1, 0.2],
    "subsample": [0.7, 0.8, 1.0],
    "min_samples_split": [2, 5, 10],
    "max_features": ["sqrt", "log2"],
}
gb_search = RandomizedSearchCV(
    GradientBoostingClassifier(random_state=42),
    gb_params, n_iter=25, cv=cv, scoring="roc_auc",
    n_jobs=-1, random_state=42, verbose=0
)
gb_search.fit(X_train_scaled, y_train)

candidates = {
    "RandomForest":     rf_search.best_estimator_,
    "XGBoost":          xgb_search.best_estimator_,
    "GradientBoosting": gb_search.best_estimator_,
}

print("\n-- Cross-Validation ROC-AUC (5-Fold) --")
best_name, best_model, best_cv_auc = None, None, 0
for name, m in candidates.items():
    cv_scores = cross_val_score(m, X_train_scaled, y_train, cv=cv, scoring="roc_auc", n_jobs=-1)
    print(f"  {name:<20}: {cv_scores.mean():.4f} +/- {cv_scores.std():.4f}")
    if cv_scores.mean() > best_cv_auc:
        best_cv_auc = cv_scores.mean()
        best_name   = name
        best_model  = m

print(f"\n[BEST] Model: {best_name} (CV AUC={best_cv_auc:.4f})")

# ─────────────────────────────────────────────
# 6. THRESHOLD TUNING on REAL validation set
#    Recall >= 0.80 constraint for risk models
# ─────────────────────────────────────────────
y_prob_val = best_model.predict_proba(X_val_scaled)[:, 1]
precisions, recalls, thresholds = precision_recall_curve(y_val, y_prob_val)
f1_scores = 2 * (precisions * recalls) / (precisions + recalls + 1e-9)

valid_mask = recalls[:-1] >= 0.80
if valid_mask.any():
    valid_f1 = np.where(valid_mask, f1_scores[:-1], 0)
    best_threshold = thresholds[np.argmax(valid_f1)]
else:
    best_threshold = thresholds[np.argmax(f1_scores[:-1])]

print(f"[THRESHOLD] Optimal: {best_threshold:.4f}")
y_pred_val = (y_prob_val >= best_threshold).astype(int)
print(f"[VAL CHECK] Recall(High)={y_pred_val[y_val==1].mean():.3f} | "
      f"Precision={y_pred_val[y_val==1].sum()/(y_pred_val.sum()+1e-9):.3f}")

# ─────────────────────────────────────────────
# 7. FINAL EVALUATION
# ─────────────────────────────────────────────
y_prob_test = best_model.predict_proba(X_test_scaled)[:, 1]
y_pred_test = (y_prob_test >= best_threshold).astype(int)

label_map = {1: "High", 0: "Medium"}
y_test_labels = y_test.map(label_map)
y_pred_labels = pd.Series(y_pred_test).map(label_map)

print("\n" + "=" * 60)
print("FINAL TEST RESULTS - Financial Model v2")
print("=" * 60)
print(classification_report(y_test_labels, y_pred_labels, target_names=["High", "Medium"]))
print(f"Accuracy : {accuracy_score(y_test, y_pred_test):.4f}")
print(f"ROC-AUC  : {roc_auc_score(y_test, y_prob_test):.4f}")

print("\nConfusion Matrix (rows=Actual, cols=Predicted):")
print("           Pred:High  Pred:Medium")
cm = confusion_matrix(y_test_labels, y_pred_labels, labels=["High", "Medium"])
print(f"Act:High     {cm[0][0]:>6}       {cm[0][1]:>6}")
print(f"Act:Medium   {cm[1][0]:>6}       {cm[1][1]:>6}")

# ─────────────────────────────────────────────
# 8. FEATURE IMPORTANCE
# ─────────────────────────────────────────────
if hasattr(best_model, "feature_importances_"):
    importance = pd.DataFrame({
        "feature": FEATURES,
        "importance": best_model.feature_importances_
    }).sort_values("importance", ascending=False)
    print("\nFeature Importances:")
    print(importance.to_string(index=False))

# ─────────────────────────────────────────────
# 9. SAVE
# ─────────────────────────────────────────────
joblib.dump(best_model, "ml/artifacts/financial_model.pkl")
joblib.dump(scaler,     "ml/artifacts/financial_scaler.pkl")
joblib.dump({
    "threshold":  best_threshold,
    "features":   FEATURES,
    "model_name": best_name,
    "cv_roc_auc": best_cv_auc,
}, "ml/artifacts/financial_meta.pkl")
print(f"\n[SAVED] financial_model.pkl ({best_name}), financial_scaler.pkl, financial_meta.pkl")

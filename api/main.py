"""
RedThread FastAPI Backend
Reads processed CSVs, trains sub-models, runs ensemble scoring.
Start with: uvicorn main:app --reload --port 8000
"""

import os
import sys
from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

# ---------- Paths ----------
ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data" / "processed"

STAGES = ["Seed", "Series A", "Series B"]

# ---------- Ensemble Weights (from models/ensemble.py) ----------
WEIGHTS = {
    "Seed":     {"behavioral": 0.35, "org": 0.30, "churn": 0.20, "financial": 0.15},
    "Series A": {"behavioral": 0.25, "org": 0.25, "churn": 0.25, "financial": 0.25},
    "Series B": {"behavioral": 0.15, "org": 0.20, "churn": 0.30, "financial": 0.35},
}

STAGE_MAP = {"Seed": 0, "Series A": 1, "Series B": 2}

# ---------- Global model containers ----------
models: dict = {}
scalers: dict = {}
dfs: dict = {}


def load_and_train():
    """Load CSVs and train all 4 sub-models at startup."""
    from sklearn.model_selection import train_test_split

    # --- Financial ---
    df_fin = pd.read_csv(DATA_DIR / "financial_features.csv")
    df_fin["stage_encoded"] = df_fin["stage"].map(STAGE_MAP)
    df_fin.dropna(subset=["stage_encoded", "risk_label"], inplace=True)
    X_fin = df_fin[["monthly_burn", "runway_months", "burn_volatility", "mrr_growth_rate", "stage_encoded"]]
    y_fin = df_fin["risk_label"]
    sc_fin = StandardScaler()
    X_fin_s = sc_fin.fit_transform(X_fin)
    m_fin = LogisticRegression(max_iter=1000, class_weight="balanced")
    m_fin.fit(X_fin_s, y_fin)
    models["financial"] = m_fin
    scalers["financial"] = sc_fin
    dfs["financial"] = df_fin

    # --- Behavioral ---
    df_beh = pd.read_csv(DATA_DIR / "behavioral_features.csv")
    df_beh["stage_encoded"] = df_beh["stage"].map(STAGE_MAP)
    df_beh.dropna(subset=["stage_encoded", "risk_label"], inplace=True)
    X_beh = df_beh[["burnout_score", "stability_score", "execution_velocity", "stage_encoded"]]
    y_beh = df_beh["risk_label"]
    sc_beh = StandardScaler()
    X_beh_s = sc_beh.fit_transform(X_beh)
    m_beh = LogisticRegression(max_iter=1000, class_weight="balanced")
    m_beh.fit(X_beh_s, y_beh)
    models["behavioral"] = m_beh
    scalers["behavioral"] = sc_beh
    dfs["behavioral"] = df_beh

    # --- Org ---
    df_org = pd.read_csv(DATA_DIR / "org_features.csv")
    df_org["stage_encoded"] = df_org["stage"].map(STAGE_MAP)
    df_org.dropna(subset=["stage_encoded", "risk_label"], inplace=True)
    X_org = df_org[["attrition_risk", "execution_velocity", "pipeline_velocity", "stage_encoded"]]
    y_org = df_org["risk_label"]
    sc_org = StandardScaler()
    X_org_s = sc_org.fit_transform(X_org)
    m_org = LogisticRegression(max_iter=1000, class_weight="balanced")
    m_org.fit(X_org_s, y_org)
    models["org"] = m_org
    scalers["org"] = sc_org
    dfs["org"] = df_org

    # --- Churn ---
    df_chu = pd.read_csv(DATA_DIR / "churn_features.csv")
    df_chu["stage_encoded"] = df_chu["stage"].map(STAGE_MAP)
    df_chu["churn_label"] = (df_chu["churn_rate"] > 0.35).astype(int)
    df_chu.dropna(subset=["stage_encoded"], inplace=True)
    X_chu = df_chu[["pipeline_velocity", "deal_aging_score", "execution_velocity", "stage_encoded"]]
    y_chu = df_chu["churn_label"]
    sc_chu = StandardScaler()
    X_chu_s = sc_chu.fit_transform(X_chu)
    m_chu = LogisticRegression(max_iter=1000, class_weight="balanced")
    m_chu.fit(X_chu_s, y_chu)
    models["churn"] = m_chu
    scalers["churn"] = sc_chu
    dfs["churn"] = df_chu

    print("[RedThread API] All 4 models trained and ready.")


def get_risk_prob(model_key: str, X_sample: np.ndarray) -> float:
    """Returns risk probability (0–1) for a given feature row."""
    m = models[model_key]
    sc = scalers[model_key]
    X_s = sc.transform(X_sample)
    return float(m.predict_proba(X_s)[0][1])


def compute_ensemble(stage: str, beh: float, org: float, chu: float, fin: float) -> float:
    w = WEIGHTS.get(stage, WEIGHTS["Series A"])
    raw = beh * w["behavioral"] + org * w["org"] + chu * w["churn"] + fin * w["financial"]
    return round(raw * 100, 2)


# ---------- FastAPI App ----------
app = FastAPI(title="RedThread Risk API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    load_and_train()


# ---------- Endpoints ----------

@app.get("/api/score")
def get_score(stage: str = Query("Series A", enum=STAGES)):
    """Ensemble RedThread risk score for a given stage."""
    stage_enc = STAGE_MAP[stage]

    df_f = dfs["financial"][dfs["financial"]["stage"] == stage]
    df_b = dfs["behavioral"][dfs["behavioral"]["stage"] == stage]
    df_o = dfs["org"][dfs["org"]["stage"] == stage]
    df_c = dfs["churn"][dfs["churn"]["stage"] == stage]

    def mean_row(df, cols):
        return df[cols].mean().values.reshape(1, -1)

    fin_risk = get_risk_prob("financial", mean_row(df_f, ["monthly_burn", "runway_months", "burn_volatility", "mrr_growth_rate", "stage_encoded"]))
    beh_risk = get_risk_prob("behavioral", mean_row(df_b, ["burnout_score", "stability_score", "execution_velocity", "stage_encoded"]))
    org_risk = get_risk_prob("org", mean_row(df_o, ["attrition_risk", "execution_velocity", "pipeline_velocity", "stage_encoded"]))
    chu_risk = get_risk_prob("churn", mean_row(df_c, ["pipeline_velocity", "deal_aging_score", "execution_velocity", "stage_encoded"]))

    score = compute_ensemble(stage, beh_risk, org_risk, chu_risk, fin_risk)
    # Health score = inverse of risk (higher score = healthier)
    health = round((1 - score / 100) * 100, 1)

    return {
        "stage": stage,
        "redthread_risk_score": score,
        "health_score": health,
        "behavioral_risk": round(beh_risk * 100, 1),
        "org_risk": round(org_risk * 100, 1),
        "churn_risk": round(chu_risk * 100, 1),
        "financial_risk": round(fin_risk * 100, 1),
    }


@app.get("/api/financials")
def get_financials(stage: str = Query("Series A", enum=STAGES)):
    """Aggregated financial metrics for a given stage."""
    df = dfs["financial"][dfs["financial"]["stage"] == stage]
    risk_dist = df["risk_label"].value_counts(normalize=True).to_dict()

    return {
        "stage": stage,
        "avg_monthly_burn": round(float(df["monthly_burn"].mean()), 0),
        "avg_runway_months": round(float(df["runway_months"].mean()), 1),
        "avg_burn_volatility": round(float(df["burn_volatility"].mean()), 3),
        "avg_mrr_growth_rate": round(float(df["mrr_growth_rate"].mean()) * 100, 1),
        "risk_label_distribution": {str(k): round(v * 100, 1) for k, v in risk_dist.items()},
        "sample_count": int(len(df)),
    }


@app.get("/api/behavioral")
def get_behavioral(stage: str = Query("Series A", enum=STAGES)):
    """Aggregated behavioral metrics for a given stage."""
    df = dfs["behavioral"][dfs["behavioral"]["stage"] == stage]
    return {
        "stage": stage,
        "avg_burnout_score": round(float(df["burnout_score"].mean()), 3),
        "avg_stability_score": round(float(df["stability_score"].mean()), 3),
        "avg_execution_velocity": round(float(df["execution_velocity"].mean()), 3),
        "sample_count": int(len(df)),
    }


@app.get("/api/org")
def get_org(stage: str = Query("Series A", enum=STAGES)):
    """Aggregated organizational metrics for a given stage."""
    df = dfs["org"][dfs["org"]["stage"] == stage]
    return {
        "stage": stage,
        "avg_attrition_risk": round(float(df["attrition_risk"].mean()), 3),
        "avg_execution_velocity": round(float(df["execution_velocity"].mean()), 3),
        "avg_pipeline_velocity": round(float(df["pipeline_velocity"].mean()), 3),
        "sample_count": int(len(df)),
    }


@app.get("/api/churn")
def get_churn(stage: str = Query("Series A", enum=STAGES)):
    """Aggregated churn metrics for a given stage."""
    df = dfs["churn"][dfs["churn"]["stage"] == stage]
    return {
        "stage": stage,
        "avg_churn_rate": round(float(df["churn_rate"].mean()) * 100, 1),
        "avg_time_to_churn_months": round(float(df["time_to_churn_months"].mean()), 1),
        "avg_deal_aging_score": round(float(df["deal_aging_score"].mean()), 3),
        "avg_pipeline_velocity": round(float(df["pipeline_velocity"].mean()), 3),
        "sample_count": int(len(df)),
    }


@app.get("/api/portfolio")
def get_portfolio():
    """Aggregated cross-stage portfolio stats for Investor view."""
    rows = []
    for stage in STAGES:
        score_data = get_score(stage)
        fin_data = get_financials(stage)
        rows.append({
            "stage": stage,
            "health_score": score_data["health_score"],
            "redthread_risk_score": score_data["redthread_risk_score"],
            "avg_runway_months": fin_data["avg_runway_months"],
            "avg_mrr_growth_rate": fin_data["avg_mrr_growth_rate"],
            "avg_monthly_burn": fin_data["avg_monthly_burn"],
            "churn_risk": score_data["churn_risk"],
            "financial_risk": score_data["financial_risk"],
        })
    return {"portfolio": rows}


@app.get("/health")
def health_check():
    return {"status": "ok", "models_loaded": list(models.keys())}

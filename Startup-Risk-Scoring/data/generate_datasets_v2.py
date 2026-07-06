"""
Dataset Generator v2 — Startup Risk Scoring System
====================================================
Generates two datasets with realistic, multi-feature risk labels.

KEY FIX from v1:
  v1 problem: risk_label was driven by a single feature (mrr_growth_rate = 79% importance)
  v2 fix:     risk_label is a composite score from ALL features, each contributing ~equally.

Financial Dataset:
  - 15,000 rows
  - 9 features (5 original + 4 new: gross_margin, burn_multiple, cac_payback_months, revenue_concentration)
  - Risk label driven by 7 independent factors

Org Dataset:
  - 15,000 rows
  - 9 features (3 original + 6 new: team_size, leadership_tenure, hiring_rate, culture_score, key_person_dependency)
  - Risk label driven by 7 independent factors

Both datasets target ~30% High risk (up from 19%) for better class balance.
"""

import numpy as np
import pandas as pd
import os

np.random.seed(42)
N = 15000
STAGES = ["Seed", "Series A", "Series B"]


# ═══════════════════════════════════════════════════════════════
# FINANCIAL DATASET
# ═══════════════════════════════════════════════════════════════

print("=" * 60)
print("Generating Financial Dataset...")
print("=" * 60)

stage = np.random.choice(STAGES, N, p=[0.45, 0.35, 0.20])

# --- Raw financial features with realistic distributions ---

# Monthly burn ($20K–$600K, log-normal skew)
monthly_burn = np.exp(np.random.normal(11.5, 0.9, N)).clip(20_000, 600_000)

# Runway (1–24 months, most startups 6–18)
runway_months = np.random.gamma(shape=2.5, scale=5, size=N).clip(1, 24)

# Burn volatility (0–0.7, higher = more unpredictable)
burn_volatility = np.random.beta(2, 5, N)

# MRR growth rate (-50% to +50% monthly)
mrr_growth_rate = np.random.normal(0.05, 0.25, N).clip(-0.5, 0.5)

# Gross margin (software: 60–80%, other: 30–60%)
gross_margin = np.random.beta(5, 3, N) * 0.6 + 0.2  # range 0.2–0.8

# Burn multiple: net burn / net new ARR (efficient < 1.5, poor > 3)
# Lower is better. Correlated inversely with mrr_growth_rate.
burn_multiple_base = np.random.lognormal(0.8, 0.6, N).clip(0.3, 10)
# Companies with low growth have higher burn multiples (realistic correlation)
burn_multiple = burn_multiple_base * (1 + np.clip(-mrr_growth_rate * 2, 0, 3))
burn_multiple = burn_multiple.clip(0.3, 12)

# CAC payback months (months to recoup customer acquisition cost)
# Healthy SaaS: 12–18 months; risky: > 24 months
cac_payback_months = np.random.gamma(shape=3, scale=7, size=N).clip(3, 48)

# Revenue concentration: % of revenue from top 3 customers
# Lower is safer. High concentration = higher risk.
revenue_concentration = np.random.beta(2, 4, N)  # 0.1 to 0.7 typical

# Stage encoded
stage_map = {"Seed": 0, "Series A": 1, "Series B": 2}
stage_encoded = np.array([stage_map[s] for s in stage])

# --- COMPOSITE RISK SCORING (each feature contributes points) ---
risk_score = np.zeros(N)

# 1. MRR growth (negative = risky)
risk_score += np.where(mrr_growth_rate < 0.0,  2, 0)
risk_score += np.where(mrr_growth_rate < 0.03, 1, 0)
risk_score += np.where(mrr_growth_rate > 0.15,-1, 0)   # bonus: fast growth lowers risk

# 2. Runway (low runway = very risky)
risk_score += np.where(runway_months < 4,  3, 0)
risk_score += np.where(runway_months < 8,  2, 0)
risk_score += np.where(runway_months < 12, 1, 0)
risk_score += np.where(runway_months > 18,-1, 0)   # bonus: long runway

# 3. Burn multiple (high = very inefficient)
risk_score += np.where(burn_multiple > 5,  2, 0)
risk_score += np.where(burn_multiple > 3,  1, 0)
risk_score += np.where(burn_multiple < 1.5,-1, 0)  # bonus: efficient

# 4. Gross margin (low = high cost base)
risk_score += np.where(gross_margin < 0.35, 2, 0)
risk_score += np.where(gross_margin < 0.50, 1, 0)
risk_score += np.where(gross_margin > 0.70,-1, 0)  # bonus: high margin

# 5. CAC payback (high = slow recoup)
risk_score += np.where(cac_payback_months > 30, 2, 0)
risk_score += np.where(cac_payback_months > 20, 1, 0)
risk_score += np.where(cac_payback_months < 12,-1, 0)  # bonus: fast payback

# 6. Revenue concentration (high = dependent on few customers)
risk_score += np.where(revenue_concentration > 0.60, 2, 0)
risk_score += np.where(revenue_concentration > 0.40, 1, 0)
risk_score += np.where(revenue_concentration < 0.20,-1, 0)  # bonus: diversified

# 7. Burn volatility (erratic burn = risk)
risk_score += np.where(burn_volatility > 0.50, 1, 0)
risk_score += np.where(burn_volatility > 0.40, 1, 0)

# Add calibrated noise so it's not perfectly deterministic
noise = np.random.normal(0, 0.5, N)
risk_score = risk_score + noise

# Threshold: top 30% by risk score = "High"
threshold = np.percentile(risk_score, 70)
risk_label = np.where(risk_score >= threshold, "High", "Medium")

# Build DataFrame
df_fin = pd.DataFrame({
    "monthly_burn":          monthly_burn.round(2),
    "runway_months":         runway_months.round(3),
    "burn_volatility":       burn_volatility.round(4),
    "mrr_growth_rate":       mrr_growth_rate.round(4),
    "gross_margin":          gross_margin.round(4),
    "burn_multiple":         burn_multiple.round(3),
    "cac_payback_months":    cac_payback_months.round(1),
    "revenue_concentration": revenue_concentration.round(4),
    "stage":                 stage,
    "risk_label":            risk_label,
})

print(f"Shape: {df_fin.shape}")
print(f"Risk label distribution:\n{df_fin['risk_label'].value_counts()}")
print(f"\nFeature-label correlations (absolute):")
df_fin["label_enc"] = (df_fin["risk_label"] == "High").astype(int)
num_cols = ["monthly_burn","runway_months","burn_volatility","mrr_growth_rate",
            "gross_margin","burn_multiple","cac_payback_months","revenue_concentration"]
corr = df_fin[num_cols + ["label_enc"]].corr()["label_enc"].drop("label_enc").abs()
print(corr.sort_values(ascending=False).round(4))
df_fin.drop(columns=["label_enc"], inplace=True)

out_path = "data/processed/financial_features.csv"
df_fin.to_csv(out_path, index=False)
print(f"\nSaved: {out_path}")


# ═══════════════════════════════════════════════════════════════
# ORG DATASET
# ═══════════════════════════════════════════════════════════════

print()
print("=" * 60)
print("Generating Organizational Dataset...")
print("=" * 60)

stage_org = np.random.choice(STAGES, N, p=[0.45, 0.35, 0.20])
stage_enc_org = np.array([stage_map[s] for s in stage_org])

# --- Raw org features ---

# Attrition risk (0=no attrition, 1=everyone leaving)
attrition_risk = np.random.beta(2, 4, N)  # skewed toward lower values

# Execution velocity (0=nothing gets done, 1=perfect)
execution_velocity = np.random.beta(4, 2, N)

# Pipeline velocity (sales pipeline speed, 0–1)
pipeline_velocity = np.random.beta(3, 3, N)

# Team size (2–500)
team_size = np.random.lognormal(3.0, 0.8, N).clip(2, 500).astype(int)

# Leadership tenure (months, 3–60)
leadership_tenure = np.random.gamma(3, 8, N).clip(3, 72)

# Hiring rate (new hires per month / team size)
hiring_rate = np.random.beta(2, 6, N)  # low is normal

# Culture/employee satisfaction score (0–1)
culture_score = np.random.beta(5, 2, N)  # most companies score 0.5–0.9

# Key person dependency (% of work concentrated in few people, 0–1)
key_person_dependency = np.random.beta(2, 4, N)

# --- COMPOSITE RISK SCORING ---
risk_score_org = np.zeros(N)

# 1. Attrition (high = risk)
risk_score_org += np.where(attrition_risk > 0.60, 2, 0)
risk_score_org += np.where(attrition_risk > 0.40, 1, 0)
risk_score_org += np.where(attrition_risk < 0.15,-1, 0)  # bonus: low attrition

# 2. Execution velocity (low = risk)
risk_score_org += np.where(execution_velocity < 0.35, 2, 0)
risk_score_org += np.where(execution_velocity < 0.50, 1, 0)
risk_score_org += np.where(execution_velocity > 0.75,-1, 0)  # bonus: high velocity

# 3. Pipeline velocity (low = risk)
risk_score_org += np.where(pipeline_velocity < 0.30, 2, 0)
risk_score_org += np.where(pipeline_velocity < 0.45, 1, 0)
risk_score_org += np.where(pipeline_velocity > 0.70,-1, 0)  # bonus

# 4. Culture score (low = risk)
risk_score_org += np.where(culture_score < 0.35, 2, 0)
risk_score_org += np.where(culture_score < 0.50, 1, 0)
risk_score_org += np.where(culture_score > 0.80,-1, 0)  # bonus

# 5. Key person dependency (high = risk)
risk_score_org += np.where(key_person_dependency > 0.60, 2, 0)
risk_score_org += np.where(key_person_dependency > 0.40, 1, 0)
risk_score_org += np.where(key_person_dependency < 0.20,-1, 0)  # bonus

# 6. Leadership tenure (short = risk, inexperienced)
risk_score_org += np.where(leadership_tenure < 8,  2, 0)
risk_score_org += np.where(leadership_tenure < 15, 1, 0)
risk_score_org += np.where(leadership_tenure > 36,-1, 0)  # bonus: experienced leaders

# 7. Hiring rate (very high hiring rate = scaling risk)
risk_score_org += np.where(hiring_rate > 0.20, 1, 0)
risk_score_org += np.where(hiring_rate > 0.30, 1, 0)

noise_org = np.random.normal(0, 0.5, N)
risk_score_org = risk_score_org + noise_org

threshold_org = np.percentile(risk_score_org, 70)
risk_label_org = np.where(risk_score_org >= threshold_org, "High", "Medium")

df_org = pd.DataFrame({
    "attrition_risk":        attrition_risk.round(4),
    "execution_velocity":    execution_velocity.round(4),
    "pipeline_velocity":     pipeline_velocity.round(4),
    "team_size":             team_size,
    "leadership_tenure":     leadership_tenure.round(1),
    "hiring_rate":           hiring_rate.round(4),
    "culture_score":         culture_score.round(4),
    "key_person_dependency": key_person_dependency.round(4),
    "stage":                 stage_org,
    "risk_label":            risk_label_org,
})

print(f"Shape: {df_org.shape}")
print(f"Risk label distribution:\n{df_org['risk_label'].value_counts()}")
print(f"\nFeature-label correlations (absolute):")
df_org["label_enc"] = (df_org["risk_label"] == "High").astype(int)
num_cols_org = ["attrition_risk","execution_velocity","pipeline_velocity",
                "team_size","leadership_tenure","hiring_rate","culture_score","key_person_dependency"]
corr_org = df_org[num_cols_org + ["label_enc"]].corr()["label_enc"].drop("label_enc").abs()
print(corr_org.sort_values(ascending=False).round(4))
df_org.drop(columns=["label_enc"], inplace=True)

out_path_org = "data/processed/org_features.csv"
df_org.to_csv(out_path_org, index=False)
print(f"\nSaved: {out_path_org}")

print()
print("=" * 60)
print("DONE. Both datasets regenerated successfully.")
print("  Financial: data/processed/financial_features.csv")
print("  Org:       data/processed/org_features.csv")
print("=" * 60)

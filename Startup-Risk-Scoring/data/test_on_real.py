import sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import pandas as pd
import numpy as np
import joblib
import warnings
warnings.filterwarnings('ignore')

from sklearn.metrics import classification_report, confusion_matrix, accuracy_score, roc_auc_score

print('='*65)
print('TRAIN : Synthetic (15,000 rows)')
print('TEST  : Real Kaggle E_RiskNet_2024.csv (500 rows)')
print('='*65)

ARTIFACTS = 'ml/artifacts'
stage_map_real = {'Seed': 0, 'Series A': 1, 'Series B': 2, 'Series C': 2, 'IPO': 2}

fin_model  = joblib.load(ARTIFACTS + '/financial_model.pkl')
fin_scaler = joblib.load(ARTIFACTS + '/financial_scaler.pkl')
fin_meta   = joblib.load(ARTIFACTS + '/financial_meta.pkl')
org_model  = joblib.load(ARTIFACTS + '/org_model.pkl')
org_scaler = joblib.load(ARTIFACTS + '/org_scaler.pkl')
org_meta   = joblib.load(ARTIFACTS + '/org_meta.pkl')

FIN_THRESHOLD = fin_meta['threshold']
ORG_THRESHOLD = org_meta['threshold']

# Load real dataset
df = pd.read_csv('E_RiskNet_2024.csv')
df['risk_label'] = df['risk_level'].map({'High': 'High', 'Medium': 'Medium', 'Low': 'Medium'})
df['stage_encoded'] = df['funding_stage'].map(stage_map_real).fillna(1).astype(int)
stage_enc = df['stage_encoded']

dist = df['risk_label'].value_counts().to_dict()
print('Real dataset:', len(df), 'rows')
print('Binary risk distribution:', dist)

# ══════════════════════════════════════════════════════
# FINANCIAL MODEL
# ══════════════════════════════════════════════════════
print()
print('='*65)
print('FINANCIAL MODEL - Tested on Real Data')
print('='*65)

monthly_burn          = df['burn_rate'].clip(5000, 600000)
mrr_growth_rate       = (df['revenue_growth'] / 100).clip(-0.5, 0.5)
gross_margin          = ((df['profit_margin'] + 50) / 100).clip(0.05, 0.95)
cac_payback_months    = (df['customer_acquisition_cost'] / 1000 * 45 + 3).clip(3, 48)
runway_months         = (df['liquidity_ratio'] * 8).clip(1, 24)
burn_multiple         = ((2.0 - df['roi']) * 3 + 0.5).clip(0.3, 12)
burn_volatility       = (df['project_delay_freq'] / 9 * 0.60 + 0.05).clip(0, 0.7)
revenue_concentration = ((1 - df['competitor_count'] / 49) * 0.6 + 0.05).clip(0.05, 0.80)

log_monthly_burn      = np.log1p(monthly_burn)
burn_to_runway_ratio  = monthly_burn / (runway_months + 1e-6)
capital_efficiency    = gross_margin / (burn_multiple + 1e-6)
cash_stress           = burn_multiple / (runway_months + 1e-6)

X_fin = pd.DataFrame({
    'log_monthly_burn':      log_monthly_burn,
    'runway_months':         runway_months,
    'burn_volatility':       burn_volatility,
    'mrr_growth_rate':       mrr_growth_rate,
    'gross_margin':          gross_margin,
    'burn_multiple':         burn_multiple,
    'cac_payback_months':    cac_payback_months,
    'revenue_concentration': revenue_concentration,
    'stage_encoded':         stage_enc,
    'burn_to_runway_ratio':  burn_to_runway_ratio,
    'capital_efficiency':    capital_efficiency,
    'cash_stress':           cash_stress,
})[fin_meta['features']]

y_true_bin = (df['risk_label'] == 'High').astype(int)
X_fin_sc   = fin_scaler.transform(X_fin)
y_prob_f   = fin_model.predict_proba(X_fin_sc)[:, 1]
y_pred_f   = (y_prob_f >= FIN_THRESHOLD).astype(int)

lm = {1: 'High', 0: 'Medium'}
print(classification_report(y_true_bin.map(lm), pd.Series(y_pred_f).map(lm), target_names=['High','Medium']))
print('Accuracy :', round(accuracy_score(y_true_bin, y_pred_f), 4))
try:
    print('ROC-AUC  :', round(roc_auc_score(y_true_bin, y_prob_f), 4))
except Exception as e:
    print('ROC-AUC  : N/A -', e)

cm_f = confusion_matrix(y_true_bin.map(lm), pd.Series(y_pred_f).map(lm), labels=['High','Medium'])
print()
print('Confusion Matrix (rows=Actual, cols=Predicted):')
print('             Pred:High  Pred:Medium')
print('Act:High    {:>9}  {:>11}'.format(cm_f[0][0], cm_f[0][1]))
print('Act:Medium  {:>9}  {:>11}'.format(cm_f[1][0], cm_f[1][1]))

# ══════════════════════════════════════════════════════
# ORG MODEL
# ══════════════════════════════════════════════════════
print()
print('='*65)
print('ORG MODEL - Tested on Real Data')
print('='*65)

attrition_risk        = (df['employee_turnover'] / 40).clip(0, 1)
execution_velocity    = (1 - df['project_delay_freq'] / 9).clip(0, 1)
pipeline_velocity     = ((df['market_growth'] + 5) / 25).clip(0, 1)
team_size_f           = df['team_size'].clip(2, 200).astype(float)
leadership_tenure     = df['duration_months'].clip(3, 72).astype(float)
hiring_rate           = (df['previous_failures'] / 4 * 0.25 + 0.02).clip(0, 0.35)
culture_score         = (1 - df['employee_turnover'] / 40).clip(0.1, 1.0)
key_person_dependency = (1 - df['team_size'] / 100).clip(0.05, 0.90)

dysfunction_index  = attrition_risk * (1 - execution_velocity) * (1 - culture_score)
team_effectiveness = execution_velocity * culture_score * (1 - attrition_risk)
velocity_gap       = (pipeline_velocity - execution_velocity).abs()

X_org = pd.DataFrame({
    'attrition_risk':        attrition_risk,
    'execution_velocity':    execution_velocity,
    'pipeline_velocity':     pipeline_velocity,
    'team_size':             team_size_f,
    'leadership_tenure':     leadership_tenure,
    'hiring_rate':           hiring_rate,
    'culture_score':         culture_score,
    'key_person_dependency': key_person_dependency,
    'stage_encoded':         stage_enc,
    'dysfunction_index':     dysfunction_index,
    'team_effectiveness':    team_effectiveness,
    'velocity_gap':          velocity_gap,
})[org_meta['features']]

X_org_sc  = org_scaler.transform(X_org)
y_prob_o  = org_model.predict_proba(X_org_sc)[:, 1]
y_pred_o  = (y_prob_o >= ORG_THRESHOLD).astype(int)

print(classification_report(y_true_bin.map(lm), pd.Series(y_pred_o).map(lm), target_names=['High','Medium']))
print('Accuracy :', round(accuracy_score(y_true_bin, y_pred_o), 4))
try:
    print('ROC-AUC  :', round(roc_auc_score(y_true_bin, y_prob_o), 4))
except Exception as e:
    print('ROC-AUC  : N/A -', e)

cm_o = confusion_matrix(y_true_bin.map(lm), pd.Series(y_pred_o).map(lm), labels=['High','Medium'])
print()
print('Confusion Matrix (rows=Actual, cols=Predicted):')
print('             Pred:High  Pred:Medium')
print('Act:High    {:>9}  {:>11}'.format(cm_o[0][0], cm_o[0][1]))
print('Act:Medium  {:>9}  {:>11}'.format(cm_o[1][0], cm_o[1][1]))

print()
print('='*65)
print('SUMMARY')
print('  Trained on : 15,000 synthetic rows')
print('  Tested on  : 500 real Kaggle rows (E_RiskNet_2024.csv)')
print('  This is real-world generalization test.')
print('='*65)

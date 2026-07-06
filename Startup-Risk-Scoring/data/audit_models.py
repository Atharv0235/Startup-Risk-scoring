import joblib, os, numpy as np
import warnings
warnings.filterwarnings('ignore')

ARTIFACTS = 'ml/artifacts'
print('='*60)
print('ARTIFACTS DIRECTORY - ALL FILES')
print('='*60)
for f in sorted(os.listdir(ARTIFACTS)):
    size = os.path.getsize(os.path.join(ARTIFACTS, f))
    print('  {:35s} {:>10,} bytes'.format(f, size))

print()
print('='*60)
print('MODEL + SCALER PARAMETER AUDIT')
print('='*60)

# ── FINANCIAL ──
print()
print('[FINANCIAL]')
fin_model  = joblib.load(ARTIFACTS + '/financial_model.pkl')
fin_scaler = joblib.load(ARTIFACTS + '/financial_scaler.pkl')
fin_meta   = joblib.load(ARTIFACTS + '/financial_meta.pkl')
fin_feat_count = len(fin_meta['features'])
fin_match = (fin_model.n_features_in_ == fin_scaler.n_features_in_ == fin_feat_count)
print('  Model type        :', type(fin_model).__name__)
print('  Model n_features  :', fin_model.n_features_in_)
print('  Scaler n_features :', fin_scaler.n_features_in_)
print('  Meta feature count:', fin_feat_count)
print('  ALL MATCH?        :', fin_match)
print('  Threshold         :', round(fin_meta['threshold'], 4))
print('  CV ROC-AUC        :', round(fin_meta['cv_roc_auc'], 4))
print('  Features          :', fin_meta['features'])
print('  Scaler mean shape :', fin_scaler.mean_.shape)
print('  Scaler std shape  :', fin_scaler.scale_.shape)

# ── ORG ──
print()
print('[ORGANIZATIONAL]')
org_model  = joblib.load(ARTIFACTS + '/org_model.pkl')
org_scaler = joblib.load(ARTIFACTS + '/org_scaler.pkl')
org_meta   = joblib.load(ARTIFACTS + '/org_meta.pkl')
org_feat_count = len(org_meta['features'])
org_match = (org_model.n_features_in_ == org_scaler.n_features_in_ == org_feat_count)
print('  Model type        :', type(org_model).__name__)
print('  Model n_features  :', org_model.n_features_in_)
print('  Scaler n_features :', org_scaler.n_features_in_)
print('  Meta feature count:', org_feat_count)
print('  ALL MATCH?        :', org_match)
print('  Threshold         :', round(org_meta['threshold'], 4))
print('  CV ROC-AUC        :', round(org_meta['cv_roc_auc'], 4))
print('  Features          :', org_meta['features'])
print('  Scaler mean shape :', org_scaler.mean_.shape)
print('  Scaler std shape  :', org_scaler.scale_.shape)

# ── BEHAVIORAL ──
print()
print('[BEHAVIORAL]')
beh_model  = joblib.load(ARTIFACTS + '/behavioral_model.pkl')
beh_scaler = joblib.load(ARTIFACTS + '/behavioral_scaler.pkl')
beh_match = (beh_model.n_features_in_ == beh_scaler.n_features_in_)
print('  Model type        :', type(beh_model).__name__)
print('  Model n_features  :', beh_model.n_features_in_)
print('  Scaler n_features :', beh_scaler.n_features_in_)
print('  ALL MATCH?        :', beh_match)
print('  Features          : [burnout_score, stability_score, execution_velocity, stage_encoded]')
print('  Scaler mean       :', beh_scaler.mean_.round(4))

# ── CHURN ──
print()
print('[CHURN]')
churn_model = joblib.load(ARTIFACTS + '/churn_model.pkl')
print('  Model type        :', type(churn_model).__name__)
print('  Model n_features  :', churn_model.n_features_in_)
print('  Features          : [pipeline_velocity, deal_aging_score, execution_velocity, stage_encoded]')
print('  Scaler            : None (raw input used in engine.py)')

# ── ENGINE vs META COLUMN ORDER ──
print()
print('='*60)
print('ENGINE vs META - FEATURE ORDER CHECK')
print('='*60)
engine_fin_cols = [
    'log_monthly_burn','runway_months','burn_volatility','mrr_growth_rate',
    'gross_margin','burn_multiple','cac_payback_months','revenue_concentration',
    'stage_encoded','burn_to_runway_ratio','capital_efficiency','cash_stress'
]
engine_org_cols = [
    'attrition_risk','execution_velocity','pipeline_velocity','team_size',
    'leadership_tenure','hiring_rate','culture_score','key_person_dependency',
    'stage_encoded','dysfunction_index','team_effectiveness','velocity_gap'
]
fin_order_ok = (engine_fin_cols == fin_meta['features'])
org_order_ok = (engine_org_cols == org_meta['features'])
print('  Financial col order matches meta :', fin_order_ok)
print('  Org col order matches meta       :', org_order_ok)

if not fin_order_ok:
    print('  FIN MISMATCHES:')
    for i,(a,b) in enumerate(zip(engine_fin_cols, fin_meta['features'])):
        if a != b:
            print('    pos {}: engine={}, meta={}'.format(i, a, b))

if not org_order_ok:
    print('  ORG MISMATCHES:')
    for i,(a,b) in enumerate(zip(engine_org_cols, org_meta['features'])):
        if a != b:
            print('    pos {}: engine={}, meta={}'.format(i, a, b))

print()
print('='*60)
overall = fin_match and org_match and beh_match and fin_order_ok and org_order_ok
print('OVERALL STATUS: ' + ('ALL GOOD - Parameters and scaling consistent' if overall else 'MISMATCH FOUND - See above'))
print('='*60)

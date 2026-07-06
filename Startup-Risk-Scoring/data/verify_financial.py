import sys
import io
import json
from ml.engine import run_redthread

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# High Risk Example (Poor financial metrics)
high_risk_data = {
    'stage': 'Series A',
    'monthly_burn': 150000,
    'runway_months': 8,
    'burn_volatility': 0.35,
    'mrr_growth_rate': 0.05,
    'gross_margin': 0.55,
    'burn_multiple': 4.5,
    'cac_payback_months': 24,
    'revenue_concentration': 0.60,
    
    # Neutral/Average values for the rest so we only see the effect of financial metrics
    'burnout_score': 0.5,
    'stability_score': 0.5,
    'attrition_risk': 0.5,
    'execution_velocity': 0.5,
    'pipeline_velocity': 0.5,
    'deal_aging_score': 0.5,
    'team_size': 20,
    'leadership_tenure': 18.0,
    'hiring_rate': 0.05,
    'culture_score': 0.70,
    'key_person_dependency': 0.30
}

# Low Risk Example (Strong financial metrics)
low_risk_data = {
    'stage': 'Series A',
    'monthly_burn': 50000,
    'runway_months': 24,
    'burn_volatility': 0.05,
    'mrr_growth_rate': 0.25,
    'gross_margin': 0.75,
    'burn_multiple': 0.8,
    'cac_payback_months': 8,
    'revenue_concentration': 0.15,
    
    # Keep the same neutral values for non-financial metrics
    'burnout_score': 0.5,
    'stability_score': 0.5,
    'attrition_risk': 0.5,
    'execution_velocity': 0.5,
    'pipeline_velocity': 0.5,
    'deal_aging_score': 0.5,
    'team_size': 20,
    'leadership_tenure': 18.0,
    'hiring_rate': 0.05,
    'culture_score': 0.70,
    'key_person_dependency': 0.30
}

print("="*60)
print("TESTING CORE FINANCIAL LOGIC IMPLEMENTATION (ml/engine.py)")
print("="*60)

res_high = run_redthread(high_risk_data)
res_low = run_redthread(low_risk_data)

print("\n--- STARTUP 1: HIGH FINANCIAL RISK ---")
print(f"Financial Model Prediction: {res_high['risk_breakdown']['financial']:.4f}")
print(f"Final Total Score:          {res_high['redthread_score']}")

print("\n--- STARTUP 2: LOW FINANCIAL RISK ---")
print(f"Financial Model Prediction: {res_low['risk_breakdown']['financial']:.4f}")
print(f"Final Total Score:          {res_low['redthread_score']}")

print("\n--- DIFFERENTIAL ---")
print(f"Difference in Financial Risk: {res_high['risk_breakdown']['financial'] - res_low['risk_breakdown']['financial']:.4f}")
print(f"Difference in Total Score:    {res_high['redthread_score'] - res_low['redthread_score']:.2f}")

if res_high['risk_breakdown']['financial'] > res_low['risk_breakdown']['financial']:
    print("\n✅ VERDICT: Financial implementation is working! Higher risk inputs result in higher internal model predictions and directly impact the total score.")
else:
    print("\n❌ VERDICT: Financial implementation failed. Differentiating metrics are not showing up.")

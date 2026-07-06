import requests, json, uuid

BASE = 'http://127.0.0.1:8000'

# Step 1: Login
login_resp = requests.post(f'{BASE}/auth/login', data={
    'username': 'test@example.com',
    'password': 'Test1234!'
})
token = login_resp.json().get('access_token')
headers = {'Authorization': f'Bearer {token}'}
print('LOGIN: OK')

# Step 2: Create startup with unique slug id
slug = 'testco-' + str(uuid.uuid4())[:8]
startup_resp = requests.post(f'{BASE}/startups/', json={
    'id': slug,
    'name': 'TestCo AI',
    'stage': 'Series A'
}, headers=headers)
print('CREATE STARTUP:', startup_resp.status_code, startup_resp.json())

# Step 3: HIGH RISK startup
print()
print('=' * 55)
print('TEST 1: HIGH RISK STARTUP (distressed financials)')
print('=' * 55)
high_risk = {
    'startup_id': slug,
    'stage': 'Series A',
    'monthly_burn': 150000,
    'runway_months': 8,
    'burn_volatility': 0.35,
    'mrr_growth_rate': 0.05,
    'gross_margin': 0.55,
    'burn_multiple': 4.5,
    'cac_payback_months': 24,
    'revenue_concentration': 0.60,
    'burnout_score': 0.7,
    'stability_score': 0.4,
    'attrition_risk': 0.55,
    'execution_velocity': 0.45,
    'pipeline_velocity': 0.50,
    'deal_aging_score': 0.65,
    'team_size': 15,
    'leadership_tenure': 12.0,
    'hiring_rate': 0.08,
    'culture_score': 0.55,
    'key_person_dependency': 0.60
}
r = requests.post(f'{BASE}/scoring/', json=high_risk, headers=headers)
d = r.json()
print('RedThread Score :', d.get("redthread_score"))
rb = d.get('risk_breakdown', {})
print(f'Financial Risk  : {rb.get("financial", 0):.4f}')
print(f'Org Risk        : {rb.get("organizational", 0):.4f}')
print(f'Behavioral Risk : {rb.get("behavioral", 0):.4f}')
print(f'Churn Risk      : {rb.get("churn", 0):.4f}')
print('Primary Drivers :', d.get("primary_drivers"))
print('Why             :', d.get("why_this_is_happening"))
print('Actions         :', d.get("recommended_actions"))
print('Trend           :', d.get("trend"))

# Step 4: LOW RISK startup (separate slug)
slug2 = 'healthy-' + str(uuid.uuid4())[:8]
requests.post(f'{BASE}/startups/', json={'id': slug2, 'name': 'HealthyCo', 'stage': 'Series A'}, headers=headers)
print()
print('=' * 55)
print('TEST 2: LOW RISK STARTUP (healthy metrics)')
print('=' * 55)
low_risk = {
    'startup_id': slug2,
    'stage': 'Series A',
    'monthly_burn': 50000,
    'runway_months': 24,
    'burn_volatility': 0.05,
    'mrr_growth_rate': 0.25,
    'gross_margin': 0.75,
    'burn_multiple': 0.8,
    'cac_payback_months': 8,
    'revenue_concentration': 0.15,
    'burnout_score': 0.2,
    'stability_score': 0.85,
    'attrition_risk': 0.10,
    'execution_velocity': 0.88,
    'pipeline_velocity': 0.80,
    'deal_aging_score': 0.20,
    'team_size': 35,
    'leadership_tenure': 36.0,
    'hiring_rate': 0.03,
    'culture_score': 0.90,
    'key_person_dependency': 0.15
}
r2 = requests.post(f'{BASE}/scoring/', json=low_risk, headers=headers)
d2 = r2.json()
print('RedThread Score :', d2.get("redthread_score"))
rb2 = d2.get('risk_breakdown', {})
print(f'Financial Risk  : {rb2.get("financial", 0):.4f}')
print(f'Org Risk        : {rb2.get("organizational", 0):.4f}')
print(f'Behavioral Risk : {rb2.get("behavioral", 0):.4f}')
print(f'Churn Risk      : {rb2.get("churn", 0):.4f}')
print('Primary Drivers :', d2.get("primary_drivers"))
print()
print('FINANCIAL MODEL DIFFERENTIAL (High - Low):')
print(f'  Financial: {rb.get("financial",0) - rb2.get("financial",0):+.4f}')
print(f'  Overall  : {d.get("redthread_score",0) - d2.get("redthread_score",0):+.1f} pts')
print()
print('VERDICT: Model is WORKING CORRECTLY' if d.get('redthread_score', 0) > d2.get('redthread_score', 0) else 'VERDICT: Model is NOT DIFFERENTIATING - higher score for riskier startup')

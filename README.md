# 🔴 RedThread — Startup Risk Scoring Platform

> **An advanced ML-powered ensemble risk scoring engine for startup investors and founders.**  
> Real-time scoring across Financial, Behavioral, Organizational, and Churn dimensions — stage-aware, explainable, and actionable.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Backend (FastAPI)](#backend-fastapi)
  - [Frontend (Next.js)](#frontend-nextjs)
- [API Endpoints](#api-endpoints)
- [ML Pipeline](#ml-pipeline)
- [License](#license)

---

## 📌 Overview

**RedThread** is a full-stack startup risk intelligence platform that evaluates the health of early-stage startups using a multi-model machine learning ensemble. The system ingests structured startup data across four pillars — financial, behavioral, organizational, and churn — and produces a composite **RedThread Risk Score** along with a **Health Score**.

Scores are stage-aware:
- **Seed** — behaviorally weighted
- **Series A** — balanced across all dimensions
- **Series B** — financially and churn weighted

---

## ✨ Features

- 🧠 **4-Model Ensemble** — Independent Logistic Regression models per domain, combined via stage-aware weighted averaging
- 📊 **Stage-Aware Scoring** — Dynamic weight allocation based on startup maturity (Seed → Series A → Series B)
- 🔴 **RedThread Risk Score** — A composite risk score (0–100) with inverse Health Score
- 🗂️ **Detailed Sub-Scores** — Behavioral, Organizational, Churn, and Financial risk breakdown
- ⚡ **FastAPI Backend** — High-performance async REST API with auto-trained models at startup
- 🌐 **Next.js Frontend** — Polished investor/founder dashboard with real-time API integration
- 📁 **Synthetic Data Pipeline** — Reproducible data generation and ML training scripts

---

## 🏗️ Architecture

```
User / Investor Dashboard (Next.js)
         │
         ▼
   FastAPI REST API  (api/main.py)
         │
   ┌─────┴──────────────────────────┐
   │         Ensemble Engine        │
   │  (Stage-Aware Weighted Score)  │
   └──┬────────┬──────┬─────────────┘
      │        │      │        │
  Financial Behavioral Org   Churn
  Model     Model      Model Model
      │        │      │        │
      └────────┴──────┴────────┘
              Data Layer
         (data/processed/*.csv)
```

---

## 🛠️ Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | Next.js 14, Tailwind CSS, React     |
| Backend     | FastAPI, Uvicorn, Python 3.11+      |
| ML Models   | Scikit-learn (Logistic Regression)  |
| Data        | Pandas, NumPy, Synthetic CSVs       |
| Dev Tools   | Node.js, npm, pip, venv             |

---

## 📁 Project Structure

```
RedThread/
├── api/
│   ├── main.py              # FastAPI app — model training + all REST endpoints
│   └── requirements.txt     # API-specific Python dependencies
│
├── ml_scripts/              # Standalone ML model scripts
│   ├── engine.py            # Core scoring engine
│   ├── ensemble.py          # Ensemble weight logic
│   ├── simulator.py         # Scenario simulator
│   ├── trends.py            # Trend analysis utilities
│   ├── alert_formatter.py   # Alert output formatter
│   └── training/            # Individual training scripts per domain
│       ├── behavioral.py
│       ├── churn.py
│       ├── financial.py
│       └── org.py
│
├── models/                  # Model definition modules
│   ├── behavioral.py
│   ├── churn.py
│   ├── financial.py
│   ├── org.py
│   ├── ensemble.py
│   └── pipeline.py
│
├── data/
│   ├── raw/                 # Original raw datasets
│   ├── synthetic/           # Synthetically generated training data
│   └── processed/           # Processed feature CSVs (used by API)
│       ├── financial_features.csv
│       ├── behavioral_features.csv
│       ├── org_features.csv
│       └── churn_features.csv
│
├── frontend/                # Next.js 14 dashboard
│   ├── src/app/             # App Router pages
│   ├── public/              # Static assets
│   ├── package.json
│   └── tailwind.config.js
│
├── requirements.txt         # Root Python dependencies
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+ & npm

---

### Backend (FastAPI)

```bash
# 1. Create and activate a virtual environment
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start the API server
cd api
uvicorn main:app --reload --port 8000
```

The API will be available at: `http://localhost:8000`  
Interactive docs (Swagger UI): `http://localhost:8000/docs`

---

### Frontend (Next.js)

```bash
# 1. Navigate to frontend
cd frontend

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

The dashboard will be available at: `http://localhost:3000`

> **Note:** Make sure the FastAPI backend is running on port `8000` before starting the frontend.

---

## 📡 API Endpoints

| Method | Endpoint          | Description                                        |
|--------|-------------------|----------------------------------------------------|
| GET    | `/api/score`      | Ensemble risk score for a given stage              |
| GET    | `/api/financials` | Aggregated financial metrics per stage             |
| GET    | `/api/behavioral` | Aggregated behavioral metrics per stage            |
| GET    | `/api/org`        | Aggregated organizational metrics per stage        |
| GET    | `/api/churn`      | Aggregated churn metrics per stage                 |
| GET    | `/api/portfolio`  | Cross-stage portfolio stats for investor view      |
| GET    | `/health`         | Health check — confirms API and models are loaded  |

All endpoints accept a `stage` query parameter: `Seed`, `Series A`, or `Series B`.

**Example:**
```
GET http://localhost:8000/api/score?stage=Series+A
```

**Response:**
```json
{
  "stage": "Series A",
  "redthread_risk_score": 42.5,
  "health_score": 57.5,
  "behavioral_risk": 38.2,
  "org_risk": 44.1,
  "churn_risk": 51.0,
  "financial_risk": 36.7
}
```

---

## 🧠 ML Pipeline

### Models

Each of the four dimensions uses an independently trained **Logistic Regression** model with class-balancing:

| Domain       | Key Features                                                              |
|--------------|---------------------------------------------------------------------------|
| Financial    | `monthly_burn`, `runway_months`, `burn_volatility`, `mrr_growth_rate`     |
| Behavioral   | `burnout_score`, `stability_score`, `execution_velocity`                  |
| Organizational | `attrition_risk`, `execution_velocity`, `pipeline_velocity`             |
| Churn        | `pipeline_velocity`, `deal_aging_score`, `execution_velocity`             |

All models also receive a `stage_encoded` feature (0=Seed, 1=Series A, 2=Series B).

### Ensemble Weights

| Stage    | Behavioral | Org  | Churn | Financial |
|----------|-----------|------|-------|-----------|
| Seed     | 35%        | 30%  | 20%   | 15%       |
| Series A | 25%        | 25%  | 25%   | 25%       |
| Series B | 15%        | 20%  | 30%   | 35%       |

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">
  <strong>Built with ❤️ for startup founders and investors.</strong><br/>
  <em>RedThread — Know the risk before it becomes a thread you can't pull.</em>
</div>

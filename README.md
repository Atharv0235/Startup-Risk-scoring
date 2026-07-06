# Startup Risk Scoring System

A comprehensive, AI-driven risk assessment platform designed to evaluate and predict the success and risk factors of startup companies. The system aggregates multiple dimensions of data—financials, behavioral metrics, organizational structure, and churn probabilities—to generate a holistic risk score.

## 🚀 Features

- **Multi-dimensional Machine Learning Models:**
  - **Financial Model:** Analyzes revenue, runway, and burn rate.
  - **Behavioral Model:** Assesses team dynamics and engagement.
  - **Organizational Model:** Evaluates structure, growth, and stability.
  - **Churn Model:** Predicts customer and talent retention risks.
- **Ensemble Engine:** Combines individual model outputs into a robust, unified risk score.
- **Third-Party Integrations:**
  - **GitHub:** Codebase activity and repository health tracking.
  - **Stripe:** Financial transaction and recurring revenue analytics.
  - **Slack:** Team communication metrics and behavioral insights.
- **RESTful API:** Well-documented endpoints for seamless integration with external tools and dashboards.
- **Robust Storage:** Secure handling and storage of processed risk data and metrics.

## 📁 Project Structure

All project files are neatly organized within the main `Startup-Risk-Scoring` directory:
- `api/` - REST API endpoints and routing.
- `core/` - Application configurations and core logic.
- `data/` - Dataset generation, auditing, and processing scripts.
- `db/` - Database schemas and connection handling.
- `frontend/` - User interface components for viewing risk dashboards.
- `integrations/` - API clients for GitHub, Stripe, and Slack.
- `ml/` - Machine learning models, training scripts, artifacts (`.pkl`), and the ensemble scoring engine.
- `services/` - External notification services (e.g., Slack & Email alerts).
- `storage/` - Local database and file storage for persistent data.

## 🛠️ Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Atharv0235/Startup-Risk-scoring.git
   cd Startup-Risk-scoring
   ```

2. **Install dependencies:**
   Ensure you have Python 3.9+ installed.
   ```bash
   pip install -r requirements.txt
   ```

3. **Environment Variables:**
   Create a `.env` file inside the `Startup-Risk-Scoring` folder containing your secret API keys (e.g., Stripe, Slack, GitHub). Note: The `.env` file is intentionally excluded from version control for security.

4. **Run the Application:**
   *(Instructions vary based on the framework used in `api/`)*
   ```bash
   uvicorn api.main:app --reload
   ```

## 🧠 Machine Learning Details

The ML pipeline is located in the `ml/` directory. It includes:
- **Training Scripts:** Individual scripts for each model type (`financial.py`, `behavioral.py`, `org.py`, `churn.py`).
- **Artifacts:** Pre-trained model weights and scalers (`.pkl` files).
- **Simulator & Trends:** Tools to simulate startup data scenarios and plot risk trends over time.

## 🤝 Contributing
Contributions, issues, and feature requests are welcome. Feel free to check issues page if you want to contribute.

## 📝 License
This project is open-source and available under standard licenses.

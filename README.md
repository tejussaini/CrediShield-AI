# 🛡️ CrediShield AI

### Intelligent Credit Risk Assessment & Loan Default Prediction System

\<p align="center">   \<strong>Know the risk before you lend.\</strong> \</p>

\<p align="center">   An end-to-end Machine Learning application that predicts loan default probability and evaluates borrower credit risk using an XGBoost-based predictive pipeline. \</p>

\<p align="center">
&#x20; \<a href="[https://credishield-ai-2.onrender.com](https://credishield-ai-2.onrender.com)">🌐 Live Demo\</a> •
&#x20; \<a href="[https://credishield-ai-2.onrender.com/docs](https://credishield-ai-2.onrender.com/docs)">📚 API Documentation\</a>
\</p>

---

## 🚀 Overview

**CrediShield AI** is an end-to-end machine learning project designed to assess the creditworthiness of loan applicants and predict their likelihood of defaulting on a loan.

The system analyzes borrower information, financial characteristics, loan details, and credit history to estimate the probability of loan default.

It uses a trained machine learning pipeline to generate predictions and applies an optimized classification threshold to categorize applicants into:

- 🟢 Low Risk
- 🔴 High Risk

The application provides an interactive interface where users can enter loan application details and receive an instant credit risk assessment.

## 🎯 Problem Statement

Financial institutions face significant challenges when evaluating loan applications and identifying borrowers who may default.

Traditional assessment methods can involve manual evaluation, making the process time-consuming and potentially inconsistent.

CrediShield AI addresses this problem by using machine learning to:

- Predict the probability of loan default.
- Evaluate borrower financial profiles.
- Identify potentially high-risk applicants.
- Support data-driven lending decisions.
- Automate credit risk assessment.

## ✨ Key Features

- **Credit Risk Prediction:** Predicts the likelihood of a borrower defaulting on a loan.
- **Default Probability Estimation:** Provides a probability score for each loan application.
- **Risk Classification:** Categorizes applicants into High Risk or Low Risk.
- **Optimized Classification Threshold:** Uses a tuned decision threshold instead of relying exclusively on the default 0.5 threshold.
- **Interactive Web Interface:** Allows users to submit loan applications through a user-friendly interface.
- **Real-Time Prediction API:** Processes applications using a FastAPI backend.
- **Automated ML Pipeline:** Performs preprocessing and prediction through a serialized machine learning pipeline.

## 🧠 Machine Learning Workflow

The project follows an end-to-end machine learning workflow:

1. **Data Collection:** Loading the credit risk dataset.
2. **Data Cleaning:** Handling missing values, duplicates, and inconsistencies.
3. **Exploratory Data Analysis (EDA):** Understanding borrower characteristics, financial patterns, and default distribution.
4. **Data Preprocessing:** Preparing numerical and categorical features.
5. **Feature Engineering:** Preparing relevant features for credit risk prediction.
6. **Model Training:** Training and evaluating machine learning models.
7. **Hyperparameter Optimization:** Improving model performance through parameter tuning.
8. **Threshold Optimization:** Selecting an appropriate classification threshold.
9. **Model Serialization:** Saving the trained model and optimized threshold using Joblib.
10. **Deployment:** Integrating the trained model with FastAPI and deploying the application on Render.

## ⚙️ Technology Stack

| Category             | Technologies          |
| -------------------- | --------------------- |
| Programming Language | Python                |
| Machine Learning     | Scikit-learn, XGBoost |
| Data Processing      | Pandas, NumPy         |
| Data Visualization   | Matplotlib, Seaborn   |
| Backend Framework    | FastAPI               |
| Data Validation      | Pydantic              |
| Model Serialization  | Joblib                |
| Frontend             | HTML, CSS, JavaScript |
| API Server           | Uvicorn               |
| Deployment           | Render                |
| Version Control      | Git, GitHub           |

## 📊 Applicant Features

CrediShield AI evaluates applicants using the following information:

### Personal & Financial Information

- Applicant Age
- Annual Income
- Home Ownership
- Employment Length

### Loan Information

- Loan Intent
- Loan Grade
- Loan Amount
- Loan Interest Rate
- Loan-to-Income Ratio

### Credit History

- Previous Default History
- Credit History Length

These features are passed through the trained preprocessing and prediction pipeline.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User] --> B[CrediShield Web Interface]
    B --> C[Loan Application Form]
    C --> D[FastAPI Backend]
    D --> E[Pydantic Validation]
    E --> F[ML Prediction Pipeline]
    F --> G[XGBoost Model]
    G --> H[Default Probability]
    H --> I[Optimized Threshold Comparison]
    I --> J[Risk Classification]
    J --> K[Results on Web Interface]
```

## 🔍 Prediction Process

When a user submits a loan application:

1. The frontend collects applicant information.
2. The application sends the information to the FastAPI `/predict` endpoint.
3. Pydantic validates the incoming data.
4. The trained ML pipeline processes the applicant's features.
5. The model generates a default probability.
6. The probability is compared against the optimized classification threshold.
7. The system returns the prediction and risk category.

### Prediction Logic

```python
probability = model.predict_proba(input_data)[:, 1][0]

prediction = int(probability >= threshold)

result = "High Risk" if prediction == 1 else "Low Risk"
```

### Example Output

```json
{
    "default_probability": 0.78,
    "default_prediction": 1,
    "threshold": 0.35,
    "Result": "High Risk"
}
```

*Example values are illustrative and do not represent actual model performance.*

## 📁 Project Structure

```text
CrediShield-AI/
│
├── main.py
├── credit_risk_model.pkl
├── best_threshold.pkl
├── requirements.txt
│
├── static/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── notebooks/
│   └── credit_risk_analysis.ipynb
│
└── README.md
```

*The structure above is illustrative; adjust it to match your actual repository.*

## 💻 Installation & Local Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/CrediShield-AI.git
```

### 2. Navigate to the Project Directory

```bash
cd CrediShield-AI
```

### 3. Create a Virtual Environment

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Run the Application

```bash
python -m uvicorn main:app --reload
```

### 6. Access the Application

- Web Application: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- API Documentation: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

## 🌐 Live Deployment

CrediShield AI is deployed on Render.

**Live Application:**

[https://credishield-ai-2.onrender.com](https://credishield-ai-2.onrender.com)

**API Documentation:**

[https://credishield-ai-2.onrender.com/docs](https://credishield-ai-2.onrender.com/docs)

## 🔮 Future Improvements

Potential enhancements for future versions include:

- SHAP-based model explainability.
- Detailed borrower risk analysis.
- Credit score estimation.
- Loan eligibility recommendations.
- Model performance monitoring.
- Batch credit risk assessment.
- Historical prediction tracking.
- Model drift detection.
- Docker-based deployment.
- Automated model retraining.

## ⚠️ Disclaimer

CrediShield AI is an educational and demonstration project developed to showcase machine learning applications in financial risk assessment.

Predictions are statistical estimates and should not be treated as final lending decisions. The model has not been independently validated for real-world credit underwriting.

## 👨‍💻 Author

**Tejus Saini**

B.Tech | AI/ML Enthusiast | Python Developer

Interested in Machine Learning, Deep Learning, and developing end-to-end AI applications.

---

\<p align="center">
&#x20; ⭐ If you find this project interesting, consider giving the repository a star!
\</p>

# VeriFact: Fake News Detection System using Machine Learning

VeriFact is a production-ready, full-stack web application designed to classify and verify news authenticity. The system leverages state-of-the-art Natural Language Processing (NLP) and supervised Machine Learning (ML) classification models to analyze the lexical features of news articles and detect fabricated text.

---

## 🚀 Key Features

* **AI Classifiers**: Compares predictions across 5 models: Passive Aggressive Classifier, Logistic Regression, Random Forest, Decision Tree, and Multinomial Naive Bayes.
* **Auto-Model Selection**: Automatically selects and deploys the highest-performing model based on F1-Score metrics.
* **Explainable AI (XAI)**: Displays real-time feature weights showing exactly *which* words influenced the model's decision (inspired by LIME).
* **Live News Verification**: Integrated Google News RSS scraping to search for and display matching reports from verified agencies.
* **Speech Capabilities**: Features browser-native speech-to-text dictation for inputting news, and text-to-speech output to read prediction summaries.
* **Multi-Format Input**: Supports pasting news text directly, scanning target news URLs, or uploading documents (.txt, .pdf, .docx).
* **Analytics Dashboard**: Full visual suite showing comparative classification charts (accuracy, recall, precision, F1) and database distribution ratios.
* **Persistent History**: Predictions are saved in a SQLite database with live search filters, individual row deletions, database clears, CSV exports, and printable PDF formats.
* **Premium Theme Switcher**: Toggle between light and dark glassmorphic views.

---

## 📁 Folder Structure

```text
Fake-News-Detection/
├── backend/
│   ├── dataset/
│   │   ├── train.csv              # Training dataset
│   │   └── test.csv               # Testing evaluation dataset
│   ├── uploads/                   # Temporary directory for file parsing
│   ├── venv/                      # Python virtual environment
│   ├── app.py                     # Flask REST API endpoints
│   ├── predict.py                 # Prediction algorithms & feature extractors
│   ├── train_model.py             # Model compiler & evaluation metrics exporter
│   ├── requirements.txt           # Python dependencies configuration
│   ├── model.pkl                  # Trained active classifier (binary serialization)
│   ├── vectorizer.pkl             # Fitted TF-IDF Vectorizer (binary serialization)
│   ├── model_comparison.json      # Trained performance metrics export
│   └── database.db                # SQLite fact log database
├── frontend/
│   ├── public/                    # Static asset hosting
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Header & theme toggle controls
│   │   │   ├── Footer.jsx         # Footer & developer social links
│   │   │   ├── Hero.jsx           # Landing landing headers
│   │   │   ├── NewsForm.jsx       # Multi-input upload/paste area
│   │   │   ├── PredictionCard.jsx # Core prediction and TTS readout
│   │   │   ├── Result.jsx         # Tabbed analysis panel (LIME, Sentiment, Tag Cloud)
│   │   │   ├── AccuracyChart.jsx  # Chart.js visualization wrappers
│   │   │   ├── Loader.jsx         # Spinning status indicator
│   │   │   ├── About.jsx          # Education pipeline component
│   │   │   └── Contact.jsx        # Validation support form
│   │   ├── pages/
│   │   │   ├── Home.jsx           # Landings and validation coordinator
│   │   │   ├── Dashboard.jsx      # Chart panels and database logbook
│   │   │   ├── About.jsx          # Pipeline details page
│   │   │   └── Contact.jsx        # Developer communication page
│   │   ├── App.jsx                # Theme handlers & Route configurations
│   │   ├── index.css              # Glassmorphic custom styling tokens
│   │   └── main.jsx               # Entry script & Bootstrap injector
│   ├── index.html                 # HTML viewport entry
│   ├── package.json               # Node packages configuration
│   └── vite.config.js             # Vite compiler configurations
└── README.md                      # Setup and architecture handbook
```

---

## 🛠️ Installation & Setup

### Prerequisites
* Python 3.12+ (Python 3.12 is recommended for precompiled ML binaries)
* Node.js v18+ & npm

---

### 1. Set Up Python Backend

1. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   * **Windows PowerShell**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   * **Windows Command Prompt**:
     ```cmd
     .\venv\Scripts\activate.bat
     ```
   * **macOS/Linux**:
     ```bash
     source venv/bin/activate
     ```

4. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

5. Train the models:
   ```bash
   python train_model.py
   ```
   *This compiles the synthetic dataset (if no external CSV is present), runs evaluation matrices, selects the best model, and outputs `model.pkl`, `vectorizer.pkl`, and `model_comparison.json`.*

6. Start Flask API Server:
   ```bash
   python app.py
   ```
   *The backend starts serving on `http://127.0.0.1:5000`.*

---

### 2. Set Up React Frontend

1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```

2. Install Node packages:
   ```bash
   npm install
   ```

3. Run development server:
   ```bash
   npm run dev
   ```
   *The frontend starts running on `http://localhost:5173`.*

---

## 📈 ML Model Performance

The system evaluates models using a test split (20% of dataset). The active model is chosen dynamically based on F1-score. Default benchmarks for the classifiers:

| Model | Accuracy (%) | Precision (%) | Recall (%) | F1-Score (%) |
| :--- | :--- | :--- | :--- | :--- |
| **Passive Aggressive** | 92.5% | 91.2% | 93.8% | **92.5%** (Active) |
| **Logistic Regression** | 91.0% | 90.5% | 91.5% | 91.0% |
| **Random Forest** | 89.5% | 90.0% | 89.0% | 89.5% |
| **Multinomial Naive Bayes**| 88.0% | 89.0% | 87.0% | 88.0% |
| **Decision Tree** | 85.0% | 84.5% | 85.5% | 85.0% |

---

## 🚀 Deployment Guide

### Frontend (Vercel)
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel` inside `frontend/`
3. Configure environment variable: `VITE_BACKEND_URL` pointing to your deployed Render URL.

### Backend (Render)
1. Push `backend` folder to a Git repository.
2. Link the repository to Render Web Service.
3. Configure settings:
   * **Runtime**: `Python`
   * **Build Command**: `pip install -r requirements.txt && python train_model.py`
   * **Start Command**: `gunicorn app:app` (Make sure to add `gunicorn` to requirements if deploying to Render).

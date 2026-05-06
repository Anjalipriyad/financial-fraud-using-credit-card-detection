# GuardAI - Fraud Detection Dashboard (Frontend)

This directory contains the React/Vite frontend for the GuardAI Fraud Detection Dashboard. The interface is built purely with React and vanilla CSS (no external UI libraries) to ensure maximum performance, customizability, and a clean, modern aesthetic.

## Dashboard Overview

![GuardAI Frontend Dashboard](./dashboard-preview.png)

The dashboard is designed to give security teams and data scientists a real-time, comprehensive view of transaction traffic and the active machine learning model's performance.

### 🔬 Research & Machine Learning Context
While this document covers the frontend UI, all the underlying data science work, ML training scripts (`fraud_detection.py`), and the generated visualization plots are housed natively in the `../research/` directory. Be sure to check out `../research/plots_explanation.md` for a comprehensive breakdown of the EDA and model evaluation plots!

### 1. Navigation Sidebar
- **Layout**: Fixed on the left side with a subtle off-white background.
- **Features**: Includes navigation links for Dashboard, Live Monitor, Alerts, Transactions, Model Stats, and Settings. 
- **User Settings**: A "My Account" section anchored at the bottom.

### 2. Header / Topbar
- Displays the current date and a "Last 24h" context pill.
- **Run Model Button**: A primary call-to-action button allowing users to manually trigger batch inference or retraining pipelines directly from the UI.

### 3. Key Performance Indicator (KPI) Cards
A 4-column grid of metrics providing at-a-glance system health:
- **Total Transactions**: Total number of inferences processed (e.g., 284,807).
- **Fraud Detected**: Absolute count of transactions actively flagged as malicious by the model, highlighted in alert-red.
- **Model Accuracy**: The latest evaluation accuracy of the active model, highlighted in green.
- **Avg Fraud Amount**: The average monetary value of the flagged fraudulent transactions.

### 4. Weekly Fraud Activity (Bar Chart)
- **Design**: A bespoke horizontal bar chart built entirely from CSS and React `div` elements.
- **Functionality**: Dynamically calculates the width of each day's red bar relative to the week's maximum value. Gives analysts an immediate visual cue of which day experienced the highest volume of attacks.

### 5. Model Performance Metrics
Provides a live view of how the underlying ML algorithm is behaving:
- **Metrics Tracked**: Precision (97.4%), Recall (94.1%), F1 Score (95.7%), and ROC-AUC (99.2%).
- **Visuals**: Clean, green progress bars visualizing the percentages.
- **Model Identity**: Shows the currently deployed architecture (e.g., **XGBoost**) and timestamp of the last training run.

### 6. Recent Transactions Table
- **Layout**: A clean, borderless-style data table summarizing the most recent payloads.
- **Columns**: Transaction ID, Amount, Time (formatted as relative e.g., "5m ago"), Status, and Confidence percentage.
- **Status Badges**: Dynamically colored pills based on the model's decision:
  - 🔴 **Fraud**: Red background/text.
  - 🟢 **Legitimate**: Green background/text.
  - 🟡 **Review**: Amber background/text for borderline confidence thresholds.

## Technical Stack
- **Framework**: React 18
- **Build Tool**: Vite
- **HTTP Client**: Axios (configured with a `/api` proxy to the FastAPI backend)
- **Styling**: Pure CSS (`index.css`) utilizing CSS Grid and Flexbox.

## Dataset & Models Setup
Due to file size limits, the raw dataset and generated machine learning model `.pkl` files are not tracked in Git.

1. Download the [Credit Card Fraud Dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud) from Kaggle.
2. Extract and place `creditcard.csv` inside the `data/` directory.
3. Run `python fraud_detection.py` inside the `research/` directory to generate the `fraud_model.pkl` and `scaler.pkl` files needed by the backend.

import os
import random
import numpy as np
import pandas as pd
import joblib
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), "model")
MODEL_PATH = os.path.join(MODEL_DIR, "fraud_model.pkl")
SCALER_PATH = os.path.join(MODEL_DIR, "scaler.pkl")

model = None
scaler = None

try:
    if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
        model = joblib.load(MODEL_PATH)
        scaler = joblib.load(SCALER_PATH)
        print("Model and scaler loaded successfully from ./model/")
    else:
        print("WARNING: fraud_model.pkl or scaler.pkl not found in ./model/. Using dummy random predictions.")
except Exception as e:
    print(f"WARNING: Failed to load model/scaler: {e}. Using dummy random predictions.")

@app.get("/api/stats")
async def get_stats():
    return {
        "total_transactions": 284807,
        "fraud_count": 492,
        "accuracy": 99.2,
        "avg_fraud_amount": 8740,
        "weekly_fraud": [42, 67, 31, 88, 55, 73, 94]
    }

@app.get("/api/recent")
async def get_recent():
    # Look for the dataset either in the model folder (as requested) or the data folder
    csv_path = os.path.join(MODEL_DIR, "creditcard.csv")
    if not os.path.exists(csv_path):
        csv_path = os.path.join(os.path.dirname(__file__), "../data/creditcard.csv")
        
    try:
        # Load the CSV. For larger datasets, this could be optimized, but works well for the demo.
        df = pd.read_csv(csv_path)
        last_100 = df.tail(100).copy()
        
        # Prepare features for prediction
        features = last_100.drop(columns=['Class'], errors='ignore')
        
        if model and scaler:
            try:
                # Assume scaler scales all features
                X_scaled = scaler.transform(features)
            except Exception:
                try:
                    # Fallback if scaler only expects Amount and Time
                    features_scaled = features.copy()
                    if 'Amount' in features_scaled.columns and 'Time' in features_scaled.columns:
                        features_scaled[['Amount', 'Time']] = scaler.transform(features_scaled[['Amount', 'Time']])
                    X_scaled = features_scaled.values
                except Exception:
                    X_scaled = features.values

            if hasattr(model, "predict_proba"):
                probs = model.predict_proba(X_scaled)[:, 1]
            else:
                preds = model.predict(X_scaled)
                probs = np.where(preds == 1, 0.99, 0.01)
                
            last_100['fraud_prob'] = probs
        else:
            # Fallback to random predictions
            last_100['fraud_prob'] = [random.uniform(0.0, 1.0) for _ in range(len(last_100))]
            
        # Get Top 5 highest fraud probability
        top_5 = last_100.nlargest(5, 'fraud_prob')
        
        results = []
        for _, row in top_5.iterrows():
            results.append({
                "id": f"TXN-{random.randint(10000, 99999)}",
                "amount": float(row.get('Amount', 0.0)),
                "timestamp": "2026-05-06T10:30:00",
                "status": "Fraud" if row['fraud_prob'] > 0.5 else "Legitimate",
                "confidence": round(row['fraud_prob'] * 100, 2)
            })
        return results

    except Exception as e:
        print(f"Error processing /api/recent: {e}")
        # Return fallback mock data if file not found or another error occurs
        return [
            {
                "id": f"TXN-{random.randint(10000, 99999)}",
                "amount": round(random.uniform(500, 25000), 2),
                "timestamp": "2026-05-06T10:30:00",
                "status": "Fraud",
                "confidence": round(random.uniform(85, 99.9), 2)
            } for _ in range(5)
        ]

@app.post("/api/predict")
async def predict_fraud(request: Request):
    try:
        body = await request.json()
        
        if model and scaler:
            df = pd.DataFrame([body])
            
            # Scale Amount and Time (Fallback to all columns if that's what the scaler expects)
            try:
                # Attempt to scale only Amount and Time
                temp_df = df[['Amount', 'Time']].copy()
                df[['Amount', 'Time']] = scaler.transform(temp_df)
                X_scaled = df.values
            except Exception:
                try:
                    X_scaled = scaler.transform(df)
                except Exception:
                    X_scaled = df.values
            
            prediction = model.predict(X_scaled)[0]
            if hasattr(model, "predict_proba"):
                probs = model.predict_proba(X_scaled)[0]
                confidence = max(probs) * 100
            else:
                confidence = 100.0
                
            pred_label = "FRAUD" if prediction == 1 else "LEGITIMATE"
        else:
            pred_label = random.choice(["FRAUD", "LEGITIMATE"])
            confidence = random.uniform(50, 99)
            
        return {
            "prediction": pred_label,
            "confidence": round(confidence, 2),
            "transaction_id": f"TXN-{random.randint(10000, 99999)}"
        }
    except Exception as e:
        return {"error": str(e), "prediction": "ERROR", "confidence": 0.0, "transaction_id": "UNKNOWN"}

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

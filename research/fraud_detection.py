import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import joblib
import warnings

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from sklearn.metrics import (accuracy_score, precision_score, recall_score,
                             f1_score, roc_auc_score, confusion_matrix,
                             roc_curve, precision_recall_curve)
from xgboost import XGBClassifier
from imblearn.over_sampling import SMOTE

# Handle warnings cleanly
warnings.filterwarnings('ignore')

# ===== SECTION 1: LOAD DATA =====
print("===== SECTION 1: LOAD DATA =====")
try:
    df = pd.read_csv('../data/creditcard.csv')
except FileNotFoundError:
    print("Error: 'creditcard.csv' not found. Please ensure the file is in the same directory.")
    exit(1)

print("Data Shape:", df.shape)
print("\nClass Distribution:")
print(df['Class'].value_counts())
print("\nMax Null Values in any column:")
print(df.isnull().sum().max())

# Drop any nulls if they exist to prevent errors later
df = df.dropna()

# ===== SECTION 2: EDA =====
print("\n===== SECTION 2: EDA =====")
# Plot class imbalance
plt.figure(figsize=(6, 4))
sns.countplot(x='Class', data=df)
plt.title('Class Imbalance')
plt.savefig('class_imbalance.png')
plt.close()

# Amount distribution
plt.figure(figsize=(10, 6))
sns.histplot(df[df['Class'] == 0]['Amount'], bins=50, color='blue', label='Non-Fraud', kde=True, stat="density", common_norm=False)
sns.histplot(df[df['Class'] == 1]['Amount'], bins=50, color='red', label='Fraud', kde=True, stat="density", common_norm=False)
plt.title('Amount Distribution (Fraud vs Non-Fraud)')
plt.xlim(0, 2000) # Amount is highly skewed
plt.legend()
plt.savefig('amount_distribution.png')
plt.close()

# Correlation heatmap
plt.figure(figsize=(12, 10))
sns.heatmap(df.corr(), cmap='coolwarm', annot=False)
plt.title('Correlation Heatmap')
plt.savefig('correlation_heatmap.png')
plt.close()

# Time distribution
plt.figure(figsize=(10, 6))
sns.histplot(df[df['Class'] == 0]['Time'], bins=50, color='blue', label='Non-Fraud', kde=True, stat="density", common_norm=False)
sns.histplot(df[df['Class'] == 1]['Time'], bins=50, color='red', label='Fraud', kde=True, stat="density", common_norm=False)
plt.title('Time Distribution (Fraud vs Non-Fraud)')
plt.legend()
plt.savefig('time_distribution.png')
plt.close()

# Boxplots for Top V Features (V1 to V4)
plt.figure(figsize=(12, 8))
for i, feature in enumerate(['V1', 'V2', 'V3', 'V4'], 1):
    plt.subplot(2, 2, i)
    sns.boxplot(x='Class', y=feature, data=df, palette='Set2', hue='Class', legend=False)
    plt.title(f'Distribution of {feature} by Class')
plt.tight_layout()
plt.savefig('boxplots_vfeatures.png')
plt.close()

print("EDA Plots saved as PNG files (class_imbalance.png, amount_distribution.png, correlation_heatmap.png, time_distribution.png, boxplots_vfeatures.png).")

# ===== SECTION 3: PREPROCESSING =====
print("\n===== SECTION 3: PREPROCESSING =====")
scaler = StandardScaler()
df[['scaled_amount', 'scaled_time']] = scaler.fit_transform(df[['Amount', 'Time']])

df.drop(['Time', 'Amount'], axis=1, inplace=True)

X = df.drop('Class', axis=1)
y = df['Class']

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

print("Class counts before SMOTE:")
print(y_train.value_counts())

smote = SMOTE(random_state=42)
X_train_smote, y_train_smote = smote.fit_resample(X_train, y_train)

print("\nClass counts after SMOTE:")
print(y_train_smote.value_counts())

# ===== SECTION 4: TRAIN 3 MODELS =====
print("\n===== SECTION 4: TRAIN 3 MODELS =====")
models = {
    'Logistic Regression': LogisticRegression(max_iter=1000, random_state=42),
    'Random Forest': RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1),
    'XGBoost': XGBClassifier(eval_metric='logloss', random_state=42)
}

results = []
trained_models = {}
roc_curves = {}
pr_curves = {}

for name, model in models.items():
    print(f"Training {name}...")
    model.fit(X_train_smote, y_train_smote)
    trained_models[name] = model
    
    y_pred = model.predict(X_test)
    y_prob = model.predict_proba(X_test)[:, 1]
    
    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred)
    rec = recall_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    roc = roc_auc_score(y_test, y_prob)
    
    fpr, tpr, _ = roc_curve(y_test, y_prob)
    roc_curves[name] = (fpr, tpr, roc)
    
    pr, re, _ = precision_recall_curve(y_test, y_prob)
    pr_curves[name] = (pr, re, f1)
    
    results.append({
        'Model': name,
        'Accuracy': acc,
        'Precision': prec,
        'Recall': rec,
        'F1-Score': f1,
        'ROC-AUC': roc
    })

results_df = pd.DataFrame(results)
print("\nModel Comparison Table:")
print(results_df.to_string(index=False))

# ===== SECTION 5: ANOMALY DETECTION =====
print("\n===== SECTION 5: ANOMALY DETECTION =====")
print("Training Isolation Forest...")
iso_forest = IsolationForest(contamination=0.01, random_state=42, n_jobs=-1)
iso_forest.fit(X_train)
iso_preds = iso_forest.predict(X_test)

# Map output: -1 for anomaly (fraud), 1 for normal (non-fraud)
iso_preds_mapped = np.where(iso_preds == -1, 1, 0)

print("\nIsolation Forest Confusion Matrix:")
print(confusion_matrix(y_test, iso_preds_mapped))
print("Isolation Forest Accuracy:", accuracy_score(y_test, iso_preds_mapped))

# ===== SECTION 6: VISUALIZE RESULTS =====
print("\n===== SECTION 6: VISUALIZE RESULTS =====")

# ROC Curves
plt.figure(figsize=(10, 8))
for name, (fpr, tpr, roc) in roc_curves.items():
    plt.plot(fpr, tpr, label=f'{name} (AUC = {roc:.4f})')
plt.plot([0, 1], [0, 1], 'k--')
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('ROC Curves')
plt.legend()
plt.savefig('roc_curves.png')
plt.close()

# Precision-Recall Curves
plt.figure(figsize=(10, 8))
for name, (pr, re, f1) in pr_curves.items():
    plt.plot(re, pr, label=f'{name} (F1 = {f1:.4f})')
plt.xlabel('Recall')
plt.ylabel('Precision')
plt.title('Precision-Recall Curves')
plt.legend()
plt.savefig('pr_curves.png')
plt.close()

# Best Model
best_model_name = results_df.loc[results_df['ROC-AUC'].idxmax(), 'Model']
best_model = trained_models[best_model_name]
print(f"Best Model based on ROC-AUC: {best_model_name}")

# Confusion matrix heatmap for best model
best_preds = best_model.predict(X_test)
cm = confusion_matrix(y_test, best_preds)
plt.figure(figsize=(6, 5))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', xticklabels=['Non-Fraud', 'Fraud'], yticklabels=['Non-Fraud', 'Fraud'])
plt.xlabel('Predicted')
plt.ylabel('Actual')
plt.title(f'Confusion Matrix - {best_model_name}')
plt.savefig('best_model_confusion_matrix.png')
plt.close()

# Feature importance for Random Forest
rf_model = trained_models['Random Forest']
importances = rf_model.feature_importances_
indices = np.argsort(importances)[::-1][:15] # Top 15
features = X.columns

plt.figure(figsize=(10, 6))
plt.title("Top 15 Feature Importances (Random Forest)")
plt.bar(range(15), importances[indices], align="center")
plt.xticks(range(15), [features[i] for i in indices], rotation=45)
plt.tight_layout()
plt.savefig('rf_feature_importance.png')
plt.close()

print("Result plots saved as PNG files (roc_curves.png, pr_curves.png, best_model_confusion_matrix.png, rf_feature_importance.png).")

# ===== SECTION 7: SAVE BEST MODEL =====
print("\n===== SECTION 7: SAVE BEST MODEL =====")
joblib.dump(best_model, 'fraud_model.pkl')
joblib.dump(scaler, 'scaler.pkl')
print(f"Saved {best_model_name} to 'fraud_model.pkl'")
print("Saved scaler to 'scaler.pkl'")

# ===== SECTION 8: PREDICT FUNCTION =====
print("\n===== SECTION 8: PREDICT FUNCTION =====")
def predict_fraud(transaction_dict):
    """
    Takes a dict of transaction features, scales Amount and Time,
    and predicts if it is fraud using the saved best model.
    """
    model = joblib.load('fraud_model.pkl')
    loaded_scaler = joblib.load('scaler.pkl')
    
    tx_df = pd.DataFrame([transaction_dict])
    
    scaled_features = loaded_scaler.transform(tx_df[['Amount', 'Time']])
    tx_df['scaled_amount'] = scaled_features[:, 0]
    tx_df['scaled_time'] = scaled_features[:, 1]
    
    tx_df.drop(['Amount', 'Time'], axis=1, inplace=True)
    
    # Ensure column order matches training data
    tx_df = tx_df[X.columns]
    
    prob = model.predict_proba(tx_df)[0][1]
    pred = model.predict(tx_df)[0]
    
    if pred == 1:
        print(f"FRAUD DETECTED ⚠️ (Confidence: {prob*100:.2f}%)")
    else:
        print(f"LEGITIMATE ✅ (Confidence: {(1-prob)*100:.2f}%)")
        
    return pred, prob

# Create an example transaction from the test set for the predict function
# We reconstruct the original Amount and Time using the inverse transform
sample_x = X_test.iloc[0].copy()
unscaled = scaler.inverse_transform([[sample_x['scaled_amount'], sample_x['scaled_time']]])

sample_dict = sample_x.to_dict()
del sample_dict['scaled_amount']
del sample_dict['scaled_time']
sample_dict['Amount'] = unscaled[0][0]
sample_dict['Time'] = unscaled[0][1]

print("Testing predict_fraud function with a sample transaction from the test set:")
predict_fraud(sample_dict)

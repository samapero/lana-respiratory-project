import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import joblib
import os

MODEL_PATH = "backend/model.pkl"

def generate_synthetic_data(num_samples=1000):
    print("Generating new synthetic Lung Cancer data for updated features...")
    np.random.seed(42)
    
    # New feature definitions based on user prompt
    features = ['voc', 'temperature', 'humidity', 'co2', 'peak', 'mean', 'auc', 'std_dev', 'rise_time']
    data = []
    
    for _ in range(num_samples):
        prob = np.random.rand()
        if prob < 0.4:
            label = "Normal"
            score = np.random.uniform(0, 30)
            voc = np.random.uniform(10, 50)
            temp = np.random.uniform(36.0, 37.0)
            humidity = np.random.uniform(40, 60)
            co2 = np.random.uniform(400, 600)
            peak = np.random.uniform(5, 15)
            mean = np.random.uniform(2, 8)
            auc = np.random.uniform(50, 150)
            std_dev = np.random.uniform(0.5, 2.0)
            rise_time = np.random.uniform(0.5, 1.5)
        elif prob < 0.7:
            label = "Moderate Risk"
            score = np.random.uniform(31, 70)
            voc = np.random.uniform(51, 150)
            temp = np.random.uniform(37.1, 37.5)
            humidity = np.random.uniform(61, 80)
            co2 = np.random.uniform(601, 1000)
            peak = np.random.uniform(16, 30)
            mean = np.random.uniform(9, 15)
            auc = np.random.uniform(151, 300)
            std_dev = np.random.uniform(2.1, 5.0)
            rise_time = np.random.uniform(1.6, 3.0)
        else:
            label = "High Risk"
            score = np.random.uniform(71, 100)
            voc = np.random.uniform(151, 300)
            temp = np.random.uniform(37.6, 39.0)
            humidity = np.random.uniform(81, 100)
            co2 = np.random.uniform(1001, 2000)
            peak = np.random.uniform(31, 60)
            mean = np.random.uniform(16, 30)
            auc = np.random.uniform(301, 600)
            std_dev = np.random.uniform(5.1, 10.0)
            rise_time = np.random.uniform(3.1, 6.0)
            
        record = [voc, temp, humidity, co2, peak, mean, auc, std_dev, rise_time, score, label]
        data.append(record)
        
    df = pd.DataFrame(data, columns=features + ['risk_score', 'classification'])
    df.to_csv('backend/lung_data_updated.csv', index=False)
    return df

def train_and_save_model():
    data_file = 'backend/lung_data_updated.csv'
    if not os.path.exists(data_file):
        data = generate_synthetic_data()
    else:
        data = pd.read_csv(data_file)

    features = ['voc', 'temperature', 'humidity', 'co2', 'peak', 'mean', 'auc', 'std_dev', 'rise_time']
    X = data[features]
    # We will train the model to predict both the string classification and a regression score
    # For simplicity in this demo, let's train two models: one for classification, one for risk_score
    y_class = data['classification']

    X_train, X_test, y_train, y_test = train_test_split(X, y_class, test_size=0.2, random_state=42)

    clf_model = RandomForestClassifier(n_estimators=100, random_state=42)
    clf_model.fit(X_train, y_train)

    joblib.dump(clf_model, MODEL_PATH)
    print(f"Model saved to {MODEL_PATH}")

def predict_risk(features_dict):
    """
    Predict the classification and generate a risk score
    """
    if not os.path.exists(MODEL_PATH):
        train_and_save_model()
        
    model = joblib.load(MODEL_PATH)
    
    # Create a DataFrame for prediction
    df = pd.DataFrame([features_dict])
    
    classification = model.predict(df)[0]
    probabilities = model.predict_proba(df)[0]
    
    # Map probability to a risk score 0-100%
    # For example, confidence of High Risk is directly a score, etc.
    # We'll construct a simple score based on probabilities
    classes = model.classes_
    high_risk_idx = list(classes).index('High Risk') if 'High Risk' in classes else -1
    moderate_risk_idx = list(classes).index('Moderate Risk') if 'Moderate Risk' in classes else -1
    
    if high_risk_idx != -1 and classification == 'High Risk':
        score = 70 + (probabilities[high_risk_idx] * 30) # 70-100
    elif moderate_risk_idx != -1 and classification == 'Moderate Risk':
        score = 30 + (probabilities[moderate_risk_idx] * 40) # 30-70
    else:
        normal_idx = list(classes).index('Normal')
        score = (1.0 - probabilities[normal_idx]) * 30 # 0-30
        
    return {
        "classification": classification,
        "risk_score": round(score, 1)
    }

if __name__ == "__main__":
    train_and_save_model()

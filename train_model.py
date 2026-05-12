import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, classification_report
import joblib
import os

def generate_synthetic_data(num_samples=500):
    print("Generating synthetic Lung Cancer data...")
    np.random.seed(42)
    
    # Define features
    features = ['TGS2600', 'TGS2602', 'TGS2611', 'TGS2610', 'TGS2620', 'TGS826']
    
    data = []
    
    for _ in range(num_samples):
        # Assign a random class
        prob = np.random.rand()
        if prob < 0.4:
            label = "Normal"
            # Lower sensor values for normal
            row = np.random.uniform(5, 30, size=6)
        elif prob < 0.7:
            label = "Early Warning"
            # Mid-range sensor values (slightly elevated)
            row = np.random.uniform(25, 60, size=6)
        else:
            label = "Lung Cancer"
            # High sensor values
            row = np.random.uniform(50, 100, size=6)
            
        record = list(row) + [label]
        data.append(record)
        
    df = pd.DataFrame(data, columns=features + ['Status'])
    df.to_csv('lung_cancer_data.csv', index=False)
    print("synthetic data saved to 'lung_cancer_data.csv'")
    return df

def train_model():
    data_file = 'lung_cancer_data.csv'
    
    # Load or generate data
    if not os.path.exists(data_file):
        data = generate_synthetic_data()
    else:
        # If file exists but we want to force new schema (optional, but safer here to just reload it)
        data = pd.read_csv(data_file)
        if 'Status' not in data.columns:
            print("Existing data might be old format. Regenerating...")
            data = generate_synthetic_data()

    # Feature selection
    features = ['TGS2600', 'TGS2602', 'TGS2611', 'TGS2610', 'TGS2620', 'TGS826']
    target = 'Status'

    X = data[features]
    y = data[target]

    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Initialize and train model
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    print(f"Model Accuracy: {accuracy:.2f}")
    print("\nClassification Report:")
    print(classification_report(y_test, y_pred))

    # Save model
    joblib.dump(model, 'model.pkl')
    print("Model saved to model.pkl")

if __name__ == "__main__":
    train_model()

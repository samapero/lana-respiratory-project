import streamlit as st
import pandas as pd
import joblib
import os

# Set page configuration
st.set_page_config(
    page_title="Lung Cancer Early Detection",
    page_icon="🫁",
    layout="centered"
)

# Load the trained model
@st.cache_resource
def load_model():
    model_path = 'model.pkl'
    if os.path.exists(model_path):
        return joblib.load(model_path)
    else:
        return None

model = load_model()

# Title and Description
st.title("🫁 Lung Cancer Breath Analysis System")
st.markdown("""
This application analyzes sensor data to determine lung health status.
The condition is classified into three stages:
1. **Normal**
2. **Early Warning**
3. **Lung Cancer**
""")

st.divider()

# Input Form
with st.form("prediction_form"):
    st.subheader("Sensor Readings Input")
    col1, col2 = st.columns(2)
    
    with col1:
        tgs2600 = st.number_input("TGS2600 (Air Contaminants)", min_value=0.0, format="%.4f")
        tgs2602 = st.number_input("TGS2602 (VOCs/Odors)", min_value=0.0, format="%.4f")
        tgs2611 = st.number_input("TGS2611 (Methane)", min_value=0.0, format="%.4f")
    
    with col2:
        tgs2610 = st.number_input("TGS2610 (LP Gas)", min_value=0.0, format="%.4f")
        tgs2620 = st.number_input("TGS2620 (Alcohol/Solvent)", min_value=0.0, format="%.4f")
        tgs826 = st.number_input("TGS826 (Ammonia)", min_value=0.0, format="%.4f")
    
    submit_button = st.form_submit_button("Analyze Data")

# Prediction Logic
if submit_button:
    if model is None:
        st.error("Error: Model file 'model.pkl' not found. Please train the model first.")
    else:
        # Create a DataFrame for the input
        input_data = pd.DataFrame({
            'TGS2600': [tgs2600],
            'TGS2602': [tgs2602],
            'TGS2611': [tgs2611],
            'TGS2610': [tgs2610],
            'TGS2620': [tgs2620],
            'TGS826': [tgs826]
        })
        
        # Make prediction
        try:
            prediction = model.predict(input_data)[0]
            probability = model.predict_proba(input_data).max()
            
            st.markdown("---")
            st.subheader("Analysis Result")
            
            # Logic for 3 stages
            if prediction == "Normal":
                st.success(f"**Result: {prediction}**")
                st.info(f"Confidence: {probability:.2%}")
                st.markdown("✅ **Status:** Lungs appear to be in a healthy condition.")
                
            elif prediction == "Early Warning":
                st.warning(f"**Result: {prediction}**")
                st.warning(f"Confidence: {probability:.2%}")
                st.markdown("⚠️ **Alert:** Early indicators of potential risk. Please consult a doctor for a check-up and X-ray.")
                
            elif prediction == "Lung Cancer":
                st.error(f"**Result: {prediction}**")
                st.error(f"Confidence: {probability:.2%}")
                st.markdown("🚨 **High Warning:** Results suggest a high probability of Lung Cancer. Please visit a hospital immediately.")
            
            else:
                # Fallback for unexpected labels
                st.write(f"Result: {prediction}")

        except Exception as e:
            st.error(f"An error occurred during analysis: {e}")

# Footer
st.markdown("---")
st.caption("Note: This is a prototype based on experimental data. It does not replace professional medical diagnosis.")

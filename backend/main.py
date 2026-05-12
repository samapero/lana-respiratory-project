from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import uvicorn
from typing import List

from . import models, schemas, auth, database, ml_model

# Create tables
models.Base.metadata.create_all(bind=database.engine)

# Initialize ML model
ml_model.train_and_save_model()

app = FastAPI(title="Respiratory Health Risk Assessment API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- AUTH ENDPOINTS ---

@app.post("/api/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(
        email=user.email,
        full_name=user.full_name,
        password_hash=hashed_password,
        age=user.age,
        gender=user.gender,
        smoking_status=user.smoking_status
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/login", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/api/users/me", response_model=schemas.User)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

# --- PUBLIC ENDPOINTS ---

@app.post("/api/predict")
def predict_guest(measurement: schemas.MeasurementCreate):
    # Predict risk score and classification without saving to DB
    prediction = ml_model.predict_risk(measurement.dict())
    return prediction

# --- MEASUREMENTS ENDPOINTS ---

@app.post("/api/measurements", response_model=schemas.Measurement)
def create_measurement(
    measurement: schemas.MeasurementCreate, 
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    # Predict risk score and classification
    prediction = ml_model.predict_risk(measurement.dict())
    
    db_measurement = models.Measurement(
        **measurement.dict(),
        user_id=current_user.id,
        risk_score=prediction["risk_score"],
        classification=prediction["classification"]
    )
    db.add(db_measurement)
    db.commit()
    db.refresh(db_measurement)
    return db_measurement

@app.get("/api/measurements", response_model=List[schemas.Measurement])
def read_measurements(
    skip: int = 0, 
    limit: int = 100, 
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(database.get_db)
):
    measurements = db.query(models.Measurement).filter(models.Measurement.user_id == current_user.id).order_by(models.Measurement.timestamp.desc()).offset(skip).limit(limit).all()
    return measurements

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)

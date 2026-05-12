from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class MeasurementBase(BaseModel):
    voc: float
    temperature: float
    humidity: float
    co2: float
    peak: float
    mean: float
    auc: float
    std_dev: float
    rise_time: float

class MeasurementCreate(MeasurementBase):
    pass

class Measurement(MeasurementBase):
    id: int
    user_id: int
    timestamp: datetime
    risk_score: float
    classification: str

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    full_name: str
    email: EmailStr
    age: Optional[int] = None
    gender: Optional[str] = None
    smoking_status: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    smoking_status: Optional[str] = None

class User(UserBase):
    id: int
    created_at: datetime
    measurements: List[Measurement] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

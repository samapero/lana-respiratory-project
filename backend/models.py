from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
import datetime
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    password_hash = Column(String)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True)
    smoking_status = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    measurements = relationship("Measurement", back_populates="owner")

class Measurement(Base):
    __tablename__ = "measurements"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Raw sensor readings
    voc = Column(Float)
    temperature = Column(Float)
    humidity = Column(Float)
    co2 = Column(Float)
    
    # Extracted features
    peak = Column(Float)
    mean = Column(Float)
    auc = Column(Float)
    std_dev = Column(Float)
    rise_time = Column(Float)
    
    # AI Results
    risk_score = Column(Float)
    classification = Column(String)

    owner = relationship("User", back_populates="measurements")

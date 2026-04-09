from sqlalchemy import Column, Integer, String, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.database import Base


class UserType(str, enum.Enum):
    brand = "brand"
    influencer = "influencer"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    password_hash = Column(String, nullable=False)
    user_type = Column(SAEnum(UserType), nullable=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    influencer_profile = relationship("InfluencerProfile", back_populates="user", uselist=False)
    brand_profile = relationship("BrandProfile", back_populates="user", uselist=False)
    sent_messages = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    received_messages = relationship("Message", foreign_keys="Message.receiver_id", back_populates="receiver")

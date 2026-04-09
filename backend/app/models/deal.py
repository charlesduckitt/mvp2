from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, JSON, DateTime, Enum as SAEnum, Text
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.database import Base


class MatchStatus(str, enum.Enum):
    pending = "pending"
    shortlisted = "shortlisted"
    rejected = "rejected"


class DealStatus(str, enum.Enum):
    pending = "pending"
    accepted = "accepted"
    rejected = "rejected"
    completed = "completed"


class PaymentStatus(str, enum.Enum):
    pending = "pending"
    paid = "paid"


class Match(Base):
    __tablename__ = "matches"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    influencer_id = Column(Integer, ForeignKey("influencer_profiles.id"), nullable=False)
    score = Column(Float, default=0.0)
    score_breakdown = Column(JSON, default=dict)
    status = Column(SAEnum(MatchStatus), default=MatchStatus.pending)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    campaign = relationship("Campaign", back_populates="matches")
    influencer = relationship("InfluencerProfile", back_populates="matches")


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    receiver_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    deal_id = Column(Integer, ForeignKey("deals.id"), nullable=True)
    content = Column(Text, nullable=False)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    sender = relationship("User", foreign_keys=[sender_id], back_populates="sent_messages")
    receiver = relationship("User", foreign_keys=[receiver_id], back_populates="received_messages")


class Deal(Base):
    __tablename__ = "deals"

    id = Column(Integer, primary_key=True, index=True)
    campaign_id = Column(Integer, ForeignKey("campaigns.id"), nullable=False)
    influencer_id = Column(Integer, ForeignKey("influencer_profiles.id"), nullable=False)
    brand_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    influencer_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    proposal_text = Column(Text, nullable=True)
    pricing = Column(Float, default=0)
    deliverables = Column(JSON, default=list)
    timeline = Column(String, nullable=True)
    terms = Column(JSON, default=list)
    status = Column(SAEnum(DealStatus), default=DealStatus.pending)
    payment_status = Column(SAEnum(PaymentStatus), default=PaymentStatus.pending)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    campaign = relationship("Campaign", back_populates="deals")
    influencer = relationship("InfluencerProfile", back_populates="deals")
    messages = relationship("Message", foreign_keys=[Message.deal_id])

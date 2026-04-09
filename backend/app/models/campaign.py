from sqlalchemy import Column, Integer, String, Float, ForeignKey, JSON, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum
from app.database import Base


class CampaignGoal(str, enum.Enum):
    sales = "sales"
    awareness = "awareness"
    engagement = "engagement"
    followers = "followers"


class CampaignStatus(str, enum.Enum):
    draft = "draft"
    active = "active"
    paused = "paused"
    completed = "completed"


class Campaign(Base):
    __tablename__ = "campaigns"

    id = Column(Integer, primary_key=True, index=True)
    brand_id = Column(Integer, ForeignKey("brand_profiles.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(String, nullable=True)
    budget_min = Column(Float, default=0)
    budget_max = Column(Float, default=0)
    target_platforms = Column(JSON, default=list)   # ["instagram", "tiktok"]
    target_niches = Column(JSON, default=list)       # ["fashion", "beauty"]
    target_country = Column(String, nullable=True)
    target_age_min = Column(Integer, default=18)
    target_age_max = Column(Integer, default=65)
    goal = Column(SAEnum(CampaignGoal), default=CampaignGoal.awareness)
    status = Column(SAEnum(CampaignStatus), default=CampaignStatus.active)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    brand = relationship("BrandProfile", back_populates="campaigns")
    matches = relationship("Match", back_populates="campaign", cascade="all, delete-orphan")
    deals = relationship("Deal", back_populates="campaign")

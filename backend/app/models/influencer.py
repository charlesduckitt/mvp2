from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, JSON, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


class InfluencerProfile(Base):
    __tablename__ = "influencer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    bio = Column(String, nullable=True)
    location = Column(String, nullable=True)
    country = Column(String, nullable=True)
    niches = Column(JSON, default=list)           # ["fashion", "beauty"]
    platforms = Column(JSON, default=list)         # ["instagram", "tiktok"]
    followers_instagram = Column(Integer, default=0)
    followers_tiktok = Column(Integer, default=0)
    followers_youtube = Column(Integer, default=0)
    followers_twitter = Column(Integer, default=0)
    engagement_rate = Column(Float, default=0.0)  # percentage e.g. 4.5
    portfolio_links = Column(JSON, default=list)   # list of URLs
    avatar_url = Column(String, nullable=True)
    is_complete = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="influencer_profile")
    matches = relationship("Match", back_populates="influencer")
    deals = relationship("Deal", back_populates="influencer")

    @property
    def total_followers(self):
        return (
            self.followers_instagram
            + self.followers_tiktok
            + self.followers_youtube
            + self.followers_twitter
        )


class BrandProfile(Base):
    __tablename__ = "brand_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    company_name = Column(String, nullable=True)
    industry = Column(String, nullable=True)
    website = Column(String, nullable=True)
    description = Column(String, nullable=True)
    logo_url = Column(String, nullable=True)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="brand_profile")
    campaigns = relationship("Campaign", back_populates="brand")

from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from app.models.user import UserType
from app.models.campaign import CampaignGoal, CampaignStatus
from app.models.deal import MatchStatus, DealStatus, PaymentStatus


# ─── Auth ────────────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    email: EmailStr
    name: str
    password: str
    user_type: UserType


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str
    user_type: UserType
    user_id: int
    name: str


class UserOut(BaseModel):
    id: int
    email: str
    name: str
    user_type: UserType
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Influencer ───────────────────────────────────────────────────────────────

class InfluencerProfileUpdate(BaseModel):
    bio: Optional[str] = None
    location: Optional[str] = None
    country: Optional[str] = None
    niches: Optional[List[str]] = None
    platforms: Optional[List[str]] = None
    followers_instagram: Optional[int] = None
    followers_tiktok: Optional[int] = None
    followers_youtube: Optional[int] = None
    followers_twitter: Optional[int] = None
    engagement_rate: Optional[float] = None
    portfolio_links: Optional[List[str]] = None
    avatar_url: Optional[str] = None


class InfluencerProfileOut(BaseModel):
    id: int
    user_id: int
    bio: Optional[str]
    location: Optional[str]
    country: Optional[str]
    niches: List[str]
    platforms: List[str]
    followers_instagram: int
    followers_tiktok: int
    followers_youtube: int
    followers_twitter: int
    engagement_rate: float
    portfolio_links: List[str]
    avatar_url: Optional[str]
    is_complete: bool
    total_followers: int
    user: UserOut

    class Config:
        from_attributes = True


# ─── Brand ────────────────────────────────────────────────────────────────────

class BrandProfileUpdate(BaseModel):
    company_name: Optional[str] = None
    industry: Optional[str] = None
    website: Optional[str] = None
    description: Optional[str] = None
    logo_url: Optional[str] = None


class BrandProfileOut(BaseModel):
    id: int
    user_id: int
    company_name: Optional[str]
    industry: Optional[str]
    website: Optional[str]
    description: Optional[str]
    logo_url: Optional[str]
    user: UserOut

    class Config:
        from_attributes = True


# ─── Campaign ─────────────────────────────────────────────────────────────────

class CampaignCreate(BaseModel):
    title: str
    description: Optional[str] = None
    budget_min: float
    budget_max: float
    target_platforms: List[str]
    target_niches: List[str]
    target_country: Optional[str] = None
    target_age_min: int = 18
    target_age_max: int = 65
    goal: CampaignGoal = CampaignGoal.awareness


class CampaignUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    target_platforms: Optional[List[str]] = None
    target_niches: Optional[List[str]] = None
    target_country: Optional[str] = None
    goal: Optional[CampaignGoal] = None
    status: Optional[CampaignStatus] = None


class CampaignOut(BaseModel):
    id: int
    brand_id: int
    title: str
    description: Optional[str]
    budget_min: float
    budget_max: float
    target_platforms: List[str]
    target_niches: List[str]
    target_country: Optional[str]
    target_age_min: int
    target_age_max: int
    goal: CampaignGoal
    status: CampaignStatus
    created_at: datetime
    brand: BrandProfileOut

    class Config:
        from_attributes = True


# ─── Match ────────────────────────────────────────────────────────────────────

class MatchOut(BaseModel):
    id: int
    campaign_id: int
    influencer_id: int
    score: float
    score_breakdown: dict
    status: MatchStatus
    created_at: datetime
    influencer: InfluencerProfileOut
    campaign: CampaignOut

    class Config:
        from_attributes = True


class MatchStatusUpdate(BaseModel):
    status: MatchStatus


# ─── Deal ─────────────────────────────────────────────────────────────────────

class DealCreate(BaseModel):
    campaign_id: int
    influencer_id: int
    proposal_text: Optional[str] = None
    pricing: float
    deliverables: List[str]
    timeline: Optional[str] = None
    terms: Optional[List[str]] = None


class DealUpdate(BaseModel):
    status: Optional[DealStatus] = None
    payment_status: Optional[PaymentStatus] = None


class DealOut(BaseModel):
    id: int
    campaign_id: int
    influencer_id: int
    brand_user_id: int
    influencer_user_id: int
    proposal_text: Optional[str]
    pricing: float
    deliverables: List[str]
    timeline: Optional[str]
    terms: List[str]
    status: DealStatus
    payment_status: PaymentStatus
    created_at: datetime
    campaign: CampaignOut
    influencer: InfluencerProfileOut

    class Config:
        from_attributes = True


# ─── Message ──────────────────────────────────────────────────────────────────

class MessageCreate(BaseModel):
    receiver_id: int
    content: str
    deal_id: Optional[int] = None


class MessageOut(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    deal_id: Optional[int]
    content: str
    is_read: bool
    created_at: datetime
    sender: UserOut

    class Config:
        from_attributes = True


# ─── Proposal Generation ──────────────────────────────────────────────────────

class ProposalRequest(BaseModel):
    campaign_id: int
    influencer_id: int


class ProposalResponse(BaseModel):
    proposal_text: str
    pricing: float
    deliverables: List[str]
    timeline: str
    terms: List[str]

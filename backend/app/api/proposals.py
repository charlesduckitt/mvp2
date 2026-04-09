from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, UserType
from app.models.influencer import BrandProfile, InfluencerProfile
from app.models.campaign import Campaign
from app.schemas import ProposalRequest, ProposalResponse
from app.core.deps import get_current_user
from app.services.proposal import generate_proposal

router = APIRouter(prefix="/proposals", tags=["proposals"])


@router.post("/generate", response_model=ProposalResponse)
async def generate_ai_proposal(
    payload: ProposalRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate an AI-powered sponsorship proposal for a campaign + influencer pair."""
    if current_user.user_type != UserType.brand:
        raise HTTPException(status_code=403, detail="Only brands can generate proposals")

    brand = db.query(BrandProfile).filter(BrandProfile.user_id == current_user.id).first()
    campaign = db.query(Campaign).filter(
        Campaign.id == payload.campaign_id, Campaign.brand_id == brand.id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    influencer = db.query(InfluencerProfile).filter(InfluencerProfile.id == payload.influencer_id).first()
    if not influencer:
        raise HTTPException(status_code=404, detail="Influencer not found")

    result = await generate_proposal(campaign, influencer)
    return ProposalResponse(**result)

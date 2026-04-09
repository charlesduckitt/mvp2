from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, UserType
from app.models.influencer import BrandProfile
from app.models.campaign import Campaign, CampaignStatus
from app.schemas import CampaignCreate, CampaignUpdate, CampaignOut
from app.core.deps import get_current_user

router = APIRouter(prefix="/campaigns", tags=["campaigns"])


def _get_brand(user: User, db: Session) -> BrandProfile:
    if user.user_type != UserType.brand:
        raise HTTPException(status_code=403, detail="Only brands can manage campaigns")
    brand = db.query(BrandProfile).filter(BrandProfile.user_id == user.id).first()
    if not brand:
        raise HTTPException(status_code=404, detail="Brand profile not found")
    return brand


@router.get("/", response_model=List[CampaignOut])
def list_campaigns(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """All active campaigns — visible to influencers for discovery."""
    return db.query(Campaign).filter(Campaign.status == CampaignStatus.active).all()


@router.get("/mine", response_model=List[CampaignOut])
def my_campaigns(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = _get_brand(current_user, db)
    return db.query(Campaign).filter(Campaign.brand_id == brand.id).order_by(Campaign.created_at.desc()).all()


@router.post("/", response_model=CampaignOut, status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: CampaignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = _get_brand(current_user, db)
    campaign = Campaign(**payload.model_dump(), brand_id=brand.id)
    db.add(campaign)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.get("/{campaign_id}", response_model=CampaignOut)
def get_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return campaign


@router.put("/{campaign_id}", response_model=CampaignOut)
def update_campaign(
    campaign_id: int,
    payload: CampaignUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = _get_brand(current_user, db)
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id, Campaign.brand_id == brand.id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(campaign, field, value)
    db.commit()
    db.refresh(campaign)
    return campaign


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    brand = _get_brand(current_user, db)
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id, Campaign.brand_id == brand.id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")
    db.delete(campaign)
    db.commit()

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, UserType
from app.models.influencer import BrandProfile, InfluencerProfile
from app.models.campaign import Campaign
from app.models.deal import Deal, DealStatus
from app.schemas import DealCreate, DealUpdate, DealOut
from app.core.deps import get_current_user

router = APIRouter(prefix="/deals", tags=["deals"])


@router.post("/", response_model=DealOut, status_code=status.HTTP_201_CREATED)
def create_deal(
    payload: DealCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.user_type != UserType.brand:
        raise HTTPException(status_code=403, detail="Only brands can create deals")

    brand = db.query(BrandProfile).filter(BrandProfile.user_id == current_user.id).first()
    campaign = db.query(Campaign).filter(
        Campaign.id == payload.campaign_id, Campaign.brand_id == brand.id
    ).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    influencer = db.query(InfluencerProfile).filter(InfluencerProfile.id == payload.influencer_id).first()
    if not influencer:
        raise HTTPException(status_code=404, detail="Influencer not found")

    deal = Deal(
        **payload.model_dump(),
        brand_user_id=current_user.id,
        influencer_user_id=influencer.user_id,
        terms=payload.terms or [],
    )
    db.add(deal)
    db.commit()
    db.refresh(deal)
    return deal


@router.get("/", response_model=List[DealOut])
def list_my_deals(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.user_type == UserType.brand:
        brand = db.query(BrandProfile).filter(BrandProfile.user_id == current_user.id).first()
        return (
            db.query(Deal)
            .join(Campaign)
            .filter(Campaign.brand_id == brand.id)
            .order_by(Deal.created_at.desc())
            .all()
        )
    else:
        profile = db.query(InfluencerProfile).filter(InfluencerProfile.user_id == current_user.id).first()
        return (
            db.query(Deal)
            .filter(Deal.influencer_id == profile.id)
            .order_by(Deal.created_at.desc())
            .all()
        )


@router.get("/{deal_id}", response_model=DealOut)
def get_deal(
    deal_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")

    # Authorisation: only involved parties can see the deal
    if current_user.id not in (deal.brand_user_id, deal.influencer_user_id):
        raise HTTPException(status_code=403, detail="Access denied")
    return deal


@router.patch("/{deal_id}", response_model=DealOut)
def update_deal(
    deal_id: int,
    payload: DealUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    deal = db.query(Deal).filter(Deal.id == deal_id).first()
    if not deal:
        raise HTTPException(status_code=404, detail="Deal not found")

    if current_user.id not in (deal.brand_user_id, deal.influencer_user_id):
        raise HTTPException(status_code=403, detail="Access denied")

    # Influencers can only accept/reject; brands can update payment status
    if payload.status and current_user.user_type == UserType.influencer:
        if payload.status not in (DealStatus.accepted, DealStatus.rejected):
            raise HTTPException(status_code=403, detail="Influencers may only accept or reject deals")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(deal, field, value)

    db.commit()
    db.refresh(deal)
    return deal

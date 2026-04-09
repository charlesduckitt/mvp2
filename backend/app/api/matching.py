from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, UserType
from app.models.influencer import BrandProfile, InfluencerProfile
from app.models.campaign import Campaign
from app.models.deal import Match
from app.schemas import MatchOut, MatchStatusUpdate
from app.core.deps import get_current_user
from app.services.matching import run_matching_for_campaign

router = APIRouter(prefix="/matching", tags=["matching"])


@router.post("/run/{campaign_id}", response_model=List[MatchOut])
def run_matching(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Trigger AI matching for a campaign. Brand-only."""
    if current_user.user_type != UserType.brand:
        raise HTTPException(status_code=403, detail="Only brands can run matching")

    brand = db.query(BrandProfile).filter(BrandProfile.user_id == current_user.id).first()
    campaign = db.query(Campaign).filter(Campaign.id == campaign_id, Campaign.brand_id == brand.id).first()
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaign not found")

    matches = run_matching_for_campaign(campaign, db)
    return matches


@router.get("/campaign/{campaign_id}", response_model=List[MatchOut])
def get_campaign_matches(
    campaign_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get all matches for a campaign, sorted by score desc."""
    matches = (
        db.query(Match)
        .filter(Match.campaign_id == campaign_id)
        .order_by(Match.score.desc())
        .all()
    )
    return matches


@router.get("/influencer/me", response_model=List[MatchOut])
def get_my_matches_as_influencer(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Influencer sees campaigns they've been matched to."""
    if current_user.user_type != UserType.influencer:
        raise HTTPException(status_code=403, detail="Influencers only")

    profile = db.query(InfluencerProfile).filter(InfluencerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    matches = (
        db.query(Match)
        .filter(Match.influencer_id == profile.id)
        .order_by(Match.score.desc())
        .all()
    )
    return matches


@router.patch("/{match_id}", response_model=MatchOut)
def update_match_status(
    match_id: int,
    payload: MatchStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Shortlist or reject a match. Brand-only."""
    if current_user.user_type != UserType.brand:
        raise HTTPException(status_code=403, detail="Only brands can update match status")

    match = db.query(Match).filter(Match.id == match_id).first()
    if not match:
        raise HTTPException(status_code=404, detail="Match not found")

    match.status = payload.status
    db.commit()
    db.refresh(match)
    return match

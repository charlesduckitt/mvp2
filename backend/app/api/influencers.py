from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.user import User, UserType
from app.models.influencer import InfluencerProfile
from app.schemas import InfluencerProfileOut, InfluencerProfileUpdate
from app.core.deps import get_current_user

router = APIRouter(prefix="/influencers", tags=["influencers"])


@router.get("/", response_model=List[InfluencerProfileOut])
def list_influencers(
    niche: str = None,
    platform: str = None,
    country: str = None,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    q = db.query(InfluencerProfile).filter(InfluencerProfile.is_complete == True)  # noqa
    results = q.all()

    if niche:
        results = [i for i in results if niche.lower() in [n.lower() for n in (i.niches or [])]]
    if platform:
        results = [i for i in results if platform.lower() in [p.lower() for p in (i.platforms or [])]]
    if country:
        results = [i for i in results if i.country and i.country.lower() == country.lower()]

    return results


@router.get("/me", response_model=InfluencerProfileOut)
def my_profile(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.user_type != UserType.influencer:
        raise HTTPException(status_code=403, detail="Only influencers can access this endpoint")
    profile = db.query(InfluencerProfile).filter(InfluencerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@router.put("/me", response_model=InfluencerProfileOut)
def update_my_profile(
    payload: InfluencerProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if current_user.user_type != UserType.influencer:
        raise HTTPException(status_code=403, detail="Only influencers can access this endpoint")

    profile = db.query(InfluencerProfile).filter(InfluencerProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(profile, field, value)

    # Mark complete if key fields are present
    profile.is_complete = bool(
        profile.niches and profile.platforms and profile.engagement_rate and profile.country
    )

    db.commit()
    db.refresh(profile)
    return profile


@router.get("/{influencer_id}", response_model=InfluencerProfileOut)
def get_influencer(
    influencer_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    profile = db.query(InfluencerProfile).filter(InfluencerProfile.id == influencer_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Influencer not found")
    return profile

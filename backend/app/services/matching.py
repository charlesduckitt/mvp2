"""
AI Matching Engine — Rule-based scoring (MVP v1)
Weights: Platform 30% | Engagement 25% | Niche 25% | Location 20%

Later upgrade path: swap calculate_match_score() with an ML model
trained on deal conversion outcomes.
"""
from __future__ import annotations
from typing import List, Tuple
from sqlalchemy.orm import Session
from app.models.influencer import InfluencerProfile
from app.models.campaign import Campaign
from app.models.deal import Match, MatchStatus


def calculate_match_score(
    influencer: InfluencerProfile,
    campaign: Campaign,
) -> Tuple[float, dict]:
    breakdown = {}

    # ── 1. Platform match (30%) ───────────────────────────────────────────────
    inf_platforms = set(p.lower() for p in (influencer.platforms or []))
    camp_platforms = set(p.lower() for p in (campaign.target_platforms or []))
    if camp_platforms:
        overlap = inf_platforms & camp_platforms
        platform_score = (len(overlap) / len(camp_platforms)) * 100
    else:
        platform_score = 60.0  # no preference = neutral
    breakdown["platform"] = round(platform_score, 1)

    # ── 2. Engagement rate (25%) ──────────────────────────────────────────────
    # Benchmarks: >1% ok, >3% good, >6% excellent (capped at 100)
    engagement_score = min((influencer.engagement_rate / 6) * 100, 100)
    breakdown["engagement"] = round(engagement_score, 1)

    # ── 3. Niche relevance (25%) ──────────────────────────────────────────────
    inf_niches = set(n.lower() for n in (influencer.niches or []))
    camp_niches = set(n.lower() for n in (campaign.target_niches or []))
    if camp_niches:
        overlap = inf_niches & camp_niches
        niche_score = (len(overlap) / len(camp_niches)) * 100
    else:
        niche_score = 60.0
    breakdown["niche"] = round(niche_score, 1)

    # ── 4. Location match (20%) ───────────────────────────────────────────────
    if not campaign.target_country or campaign.target_country.lower() in ("global", "worldwide", "any"):
        location_score = 80.0
    elif influencer.country and influencer.country.lower() == campaign.target_country.lower():
        location_score = 100.0
    elif influencer.country and _same_region(influencer.country, campaign.target_country):
        location_score = 60.0
    else:
        location_score = 20.0
    breakdown["location"] = round(location_score, 1)

    # ── Weighted total ────────────────────────────────────────────────────────
    total = (
        platform_score * 0.30
        + engagement_score * 0.25
        + niche_score * 0.25
        + location_score * 0.20
    )
    return round(total, 1), breakdown


def _same_region(country_a: str, country_b: str) -> bool:
    """Rough continent grouping — good enough for MVP."""
    africa = {"south africa", "nigeria", "kenya", "ghana", "ethiopia", "tanzania",
              "uganda", "egypt", "morocco", "zimbabwe", "zambia", "botswana"}
    a, b = country_a.lower(), country_b.lower()
    return (a in africa) == (b in africa)


def run_matching_for_campaign(campaign: Campaign, db: Session) -> List[Match]:
    """
    Run matching for all complete influencer profiles against a campaign.
    Upserts Match records (score always refreshed).
    Returns a sorted list of matches (highest score first).
    """
    influencers: List[InfluencerProfile] = (
        db.query(InfluencerProfile).filter(InfluencerProfile.is_complete == True).all()  # noqa: E712
    )

    results: List[Match] = []
    for inf in influencers:
        score, breakdown = calculate_match_score(inf, campaign)

        existing = (
            db.query(Match)
            .filter(Match.campaign_id == campaign.id, Match.influencer_id == inf.id)
            .first()
        )
        if existing:
            existing.score = score
            existing.score_breakdown = breakdown
            results.append(existing)
        else:
            match = Match(
                campaign_id=campaign.id,
                influencer_id=inf.id,
                score=score,
                score_breakdown=breakdown,
                status=MatchStatus.pending,
            )
            db.add(match)
            results.append(match)

    db.commit()
    results.sort(key=lambda m: m.score, reverse=True)
    return results

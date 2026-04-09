"""
Proposal generation service.
Uses OpenAI if OPENAI_API_KEY is set; falls back to a deterministic
template so the app works without an API key during development.
"""
import json
from typing import Optional
from app.config import settings
from app.models.influencer import InfluencerProfile
from app.models.campaign import Campaign


async def generate_proposal(
    campaign: Campaign,
    influencer: InfluencerProfile,
) -> dict:
    if settings.OPENAI_API_KEY:
        return await _openai_proposal(campaign, influencer)
    return _template_proposal(campaign, influencer)


async def _openai_proposal(campaign: Campaign, influencer: InfluencerProfile) -> dict:
    from openai import AsyncOpenAI
    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

    total_followers = influencer.total_followers
    platforms_str = ", ".join(influencer.platforms or [])
    niches_str = ", ".join(influencer.niches or [])
    budget_range = f"R{campaign.budget_min:,.0f}–R{campaign.budget_max:,.0f}"

    prompt = f"""You are a sponsorship deal specialist. Generate a professional sponsorship proposal.

Campaign: {campaign.title}
Brand goal: {campaign.goal}
Budget: {budget_range}
Target platforms: {", ".join(campaign.target_platforms or [])}
Target niche: {", ".join(campaign.target_niches or [])}

Influencer name: {influencer.user.name}
Platforms: {platforms_str}
Niches: {niches_str}
Total followers: {total_followers:,}
Engagement rate: {influencer.engagement_rate}%
Location: {influencer.country or "Not specified"}

Return ONLY valid JSON with these exact keys:
{{
  "proposal_text": "A warm 2-3 paragraph proposal letter",
  "pricing": <number in ZAR, within budget range>,
  "deliverables": ["deliverable 1", "deliverable 2", "deliverable 3"],
  "timeline": "e.g. 3 weeks from agreement",
  "terms": ["term 1", "term 2", "term 3"]
}}"""

    response = await client.chat.completions.create(
        model="gpt-4o-mini",
        messages=[{"role": "user", "content": prompt}],
        temperature=0.7,
        max_tokens=800,
    )

    raw = response.choices[0].message.content.strip()
    # Strip markdown fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


def _template_proposal(campaign: Campaign, influencer: InfluencerProfile) -> dict:
    """Deterministic fallback — no API key needed."""
    budget_mid = (campaign.budget_min + campaign.budget_max) / 2
    pricing = round(budget_mid * 0.75 / 100) * 100  # 75% of midpoint, rounded

    influencer_name = influencer.user.name
    brand_name = campaign.brand.user.name if campaign.brand else "the brand"
    platforms = ", ".join(influencer.platforms or ["your platforms"])
    goal = campaign.goal.value if campaign.goal else "brand awareness"

    proposal_text = (
        f"Dear {brand_name} team,\n\n"
        f"I'm thrilled to propose a collaboration between myself and {campaign.title}. "
        f"With {influencer.total_followers:,} followers across {platforms} and an "
        f"engagement rate of {influencer.engagement_rate}%, my audience is perfectly "
        f"aligned with your {goal} goals.\n\n"
        f"I believe this partnership can deliver measurable results and authentic "
        f"reach within your target market. I look forward to creating content that "
        f"resonates deeply with both our audiences.\n\n"
        f"Best regards,\n{influencer_name}"
    )

    deliverables = [
        "3× dedicated Instagram/TikTok posts featuring the product",
        "2× Instagram Stories with swipe-up link",
        "1× YouTube integration (if applicable)",
        "Usage rights for brand's social channels (30 days)",
    ]

    terms = [
        "50% payment upfront, 50% on content delivery",
        "Brand has 48h to approve content before publishing",
        "Content must remain live for minimum 30 days",
        "Creator retains creative direction rights",
    ]

    return {
        "proposal_text": proposal_text,
        "pricing": pricing,
        "deliverables": deliverables[:3],
        "timeline": "3 weeks from agreement date",
        "terms": terms,
    }

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import create_tables
from app.api import auth, influencers, campaigns, matching, proposals, deals, messages

app = FastAPI(
    title="Sponsor AI API",
    version="1.0.0",
    description="AI-powered influencer marketplace",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Tighten to your Cloudflare domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(influencers.router, prefix="/api/v1")
app.include_router(campaigns.router, prefix="/api/v1")
app.include_router(matching.router, prefix="/api/v1")
app.include_router(proposals.router, prefix="/api/v1")
app.include_router(deals.router, prefix="/api/v1")
app.include_router(messages.router, prefix="/api/v1")


@app.on_event("startup")
def startup():
    create_tables()
    _seed_demo_data()


def _seed_demo_data():
    """Seed a handful of demo influencers and a brand so the app isn't empty on first run."""
    from app.database import SessionLocal
    from app.models.user import User, UserType
    from app.models.influencer import InfluencerProfile, BrandProfile
    from app.core.security import hash_password

    db = SessionLocal()
    try:
        if db.query(User).count() > 0:
            return  # Already seeded

        demo_influencers = [
            {
                "email": "amara@demo.com", "name": "Amara Osei",
                "niches": ["fashion", "lifestyle"], "platforms": ["instagram", "tiktok"],
                "followers_instagram": 85000, "followers_tiktok": 120000,
                "engagement_rate": 5.2, "country": "South Africa",
                "location": "Johannesburg", "bio": "Fashion & lifestyle creator based in Joburg 🌍",
            },
            {
                "email": "tunde@demo.com", "name": "Tunde Bello",
                "niches": ["tech", "finance"], "platforms": ["youtube", "twitter"],
                "followers_youtube": 45000, "followers_twitter": 28000,
                "engagement_rate": 3.8, "country": "Nigeria",
                "location": "Lagos", "bio": "Breaking down African fintech, one video at a time.",
            },
            {
                "email": "zara@demo.com", "name": "Zara Mokoena",
                "niches": ["beauty", "lifestyle"], "platforms": ["instagram", "youtube"],
                "followers_instagram": 210000, "followers_youtube": 67000,
                "engagement_rate": 6.9, "country": "South Africa",
                "location": "Cape Town", "bio": "Beauty tutorials for African skin tones 💄",
            },
            {
                "email": "kwame@demo.com", "name": "Kwame Asante",
                "niches": ["fitness", "health"], "platforms": ["instagram", "tiktok"],
                "followers_instagram": 52000, "followers_tiktok": 89000,
                "engagement_rate": 7.4, "country": "Ghana",
                "location": "Accra", "bio": "Certified PT. Making fitness accessible in Africa.",
            },
            {
                "email": "leila@demo.com", "name": "Leila Dlamini",
                "niches": ["food", "travel"], "platforms": ["instagram", "youtube"],
                "followers_instagram": 38000, "followers_youtube": 15000,
                "engagement_rate": 4.1, "country": "South Africa",
                "location": "Durban", "bio": "Exploring African cuisine and hidden gems 🍽️✈️",
            },
        ]

        for data in demo_influencers:
            user = User(
                email=data["email"], name=data["name"],
                password_hash=hash_password("demo1234"),
                user_type=UserType.influencer,
            )
            db.add(user)
            db.flush()
            profile = InfluencerProfile(
                user_id=user.id,
                bio=data["bio"],
                location=data["location"],
                country=data["country"],
                niches=data["niches"],
                platforms=data["platforms"],
                followers_instagram=data.get("followers_instagram", 0),
                followers_tiktok=data.get("followers_tiktok", 0),
                followers_youtube=data.get("followers_youtube", 0),
                followers_twitter=data.get("followers_twitter", 0),
                engagement_rate=data["engagement_rate"],
                is_complete=True,
            )
            db.add(profile)

        # Demo brand
        brand_user = User(
            email="brand@demo.com", name="Cape Brew Co.",
            password_hash=hash_password("demo1234"),
            user_type=UserType.brand,
        )
        db.add(brand_user)
        db.flush()
        db.add(BrandProfile(
            user_id=brand_user.id,
            company_name="Cape Brew Co.",
            industry="Food & Beverage",
            website="https://capebrew.co.za",
            description="Craft beer brewed in the Cape Winelands.",
        ))

        db.commit()
        print("✅ Demo data seeded")
    except Exception as e:
        db.rollback()
        print(f"⚠️  Seed skipped: {e}")
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok", "service": "sponsor-ai-api"}

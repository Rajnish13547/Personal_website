"""Initial placeholder content seeded into MongoDB on first startup."""
from datetime import datetime, timezone
import uuid


def _id():
    return str(uuid.uuid4())


def now_iso():
    return datetime.now(timezone.utc).isoformat()


INTRO_CONTENT = {
    "_key": "intro",
    "name": "Rajnish",
    "title": "Software Engineer · Traveler · Maker",
    "tagline": "Building thoughtful software, one commit at a time.",
    "bio": (
        "Hi, I'm Rajnish. I build software, travel as often as I can, and "
        "spend my weekends chasing small obsessions — pottery, photography, "
        "and a slowly growing collection of fountain pens. This site is a "
        "personal corner of the internet where I share what I work on and "
        "where I've been."
    ),
    "profile_image": "https://images.pexels.com/photos/31200092/pexels-photo-31200092.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
    "social_links": [
        {"label": "GitHub", "url": "https://github.com/", "icon": "github"},
        {"label": "LinkedIn", "url": "https://linkedin.com/", "icon": "linkedin"},
        {"label": "Twitter", "url": "https://twitter.com/", "icon": "twitter"},
    ],
    "resume_url": "",
    "updated_at": now_iso(),
}


PROFESSIONAL_CONTENT = {
    "_key": "professional",
    "summary": (
        "Eight years of building products across fintech, developer tools, "
        "and consumer mobile. I care about clean abstractions, fast feedback "
        "loops, and software that respects the user's time."
    ),
    "github_url": "https://github.com/",
    "resume_url": "",
    "experiences": [
        {
            "id": _id(),
            "company": "Acme Labs",
            "role": "Senior Software Engineer",
            "period": "2023 — Present",
            "location": "Remote",
            "description": (
                "Leading a small team building distributed systems. "
                "Owned the migration from monolith to event-driven services, "
                "cut p99 latency by 40%."
            ),
            "projects": [
                "Real-time pricing engine (Go, Kafka)",
                "Internal observability platform",
            ],
        },
        {
            "id": _id(),
            "company": "Northstar",
            "role": "Software Engineer",
            "period": "2020 — 2023",
            "location": "Bangalore",
            "description": (
                "Shipped consumer-facing features for a 10M+ user app. "
                "Mentored four junior engineers and built the on-call playbook."
            ),
            "projects": [
                "Onboarding redesign (+18% activation)",
                "Notification orchestration service",
            ],
        },
        {
            "id": _id(),
            "company": "Bitly Studios",
            "role": "Junior Engineer",
            "period": "2017 — 2020",
            "location": "Pune",
            "description": (
                "First engineering job. Built CRUD APIs, learned how to "
                "review code, and discovered that production debugging is "
                "an art form."
            ),
            "projects": ["Admin dashboard", "Stripe integration"],
        },
    ],
    "updated_at": now_iso(),
}


HOBBIES_CONTENT = {
    "_key": "hobbies",
    "intro": (
        "Outside of work I keep my hands busy. These are the things I "
        "return to when I need to slow down."
    ),
    "items": [
        {
            "id": _id(),
            "title": "Pottery",
            "description": (
                "I throw on the wheel most Saturdays. Wonky bowls, lopsided "
                "mugs, the occasional decent vase."
            ),
            "images": [
                "https://images.unsplash.com/photo-1633931763868-550c1ccc4a1d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwyfHxtaW5pbWFsaXN0JTIwcG90dGVyeSUyMGFydCUyMHBob3RvZ3JhcGh5JTIwc3R1ZGlvfGVufDB8fHx8MTc3NzQwNzM5OHww&ixlib=rb-4.1.0&q=85",
                "https://images.unsplash.com/photo-1608719509659-2741cdefd746?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODh8MHwxfHNlYXJjaHwzfHxtaW5pbWFsaXN0JTIwcG90dGVyeSUyMGFydCUyMHBob3RvZ3JhcGh5JTIwc3R1ZGlvfGVufDB8fHx8MTc3NzQwNzM5OHww&ixlib=rb-4.1.0&q=85",
            ],
        },
        {
            "id": _id(),
            "title": "Film Photography",
            "description": (
                "Mostly 35mm Portra. I like the way film slows me down."
            ),
            "images": [
                "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=940&q=80",
                "https://images.unsplash.com/photo-1493612276216-ee3925520721?w=940&q=80",
            ],
        },
        {
            "id": _id(),
            "title": "Long Walks",
            "description": (
                "A 10km walk fixes most problems. The ones it doesn't, a "
                "second walk usually does."
            ),
            "images": [
                "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=940&q=80",
            ],
        },
    ],
    "updated_at": now_iso(),
}


# Travel blog destinations
JAPAN_ID = _id()
NETHERLANDS_ID = _id()
ICELAND_ID = _id()

DESTINATIONS = [
    {
        "id": JAPAN_ID,
        "slug": "japan",
        "name": "Japan",
        "region": "East Asia",
        "summary": "Three weeks across Tokyo, Kyoto, and the Fuji Five Lakes.",
        "cover_image": "https://images.pexels.com/photos/31388903/pexels-photo-31388903.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "created_at": now_iso(),
    },
    {
        "id": NETHERLANDS_ID,
        "slug": "netherlands",
        "name": "Netherlands",
        "region": "Europe",
        "summary": "Canals, cycling, and stroopwafels in Amsterdam and Utrecht.",
        "cover_image": "https://images.unsplash.com/photo-1576924542622-772579da7841?w=940&q=80",
        "created_at": now_iso(),
    },
    {
        "id": ICELAND_ID,
        "slug": "iceland",
        "name": "Iceland",
        "region": "Northern Europe",
        "summary": "Ten days of waterfalls, glaciers, and the Ring Road.",
        "cover_image": "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=940&q=80",
        "created_at": now_iso(),
    },
]


BLOG_POSTS = [
    {
        "id": _id(),
        "destination_id": JAPAN_ID,
        "slug": "first-night-in-tokyo",
        "title": "First night in Tokyo",
        "excerpt": "Jetlag, conbini sandwiches, and the quiet hum of Shinjuku at 2am.",
        "cover_image": "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=940&q=80",
        "tags": ["city", "food", "night"],
        "content": (
            "## Arrival\n\nThe flight lands at Haneda just past 9pm. My body thinks it's "
            "4 in the afternoon and lunch was 10 hours ago. The Yamanote line is "
            "almost empty.\n\n"
            "## A 7-Eleven sandwich changed me\n\nI know everyone says this. They are right.\n\n"
            "## Walking Shinjuku at midnight\n\nShinjuku at midnight is its own ecosystem — "
            "drunk salarymen, foreign tourists trying to find their hotels, neon "
            "reflecting off wet pavement. I walked for two hours and didn't take a "
            "single photo. Sometimes that's the right thing to do."
        ),
        "video_embed": "",
        "published_at": now_iso(),
        "created_at": now_iso(),
    },
    {
        "id": _id(),
        "destination_id": JAPAN_ID,
        "slug": "kyoto-temples",
        "title": "Kyoto, slowly",
        "excerpt": "Three temples in three days. That's all you really need.",
        "cover_image": "https://images.pexels.com/photos/33870367/pexels-photo-33870367.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "tags": ["temples", "nature", "slow-travel"],
        "content": (
            "## Fushimi Inari at sunrise\n\nGet there at 6am. By 9 it's a different "
            "place — still beautiful, just less yours.\n\n"
            "## Ginkaku-ji and the moss garden\n\nNot as flashy as its golden cousin. "
            "I liked it more.\n\n"
            "## The walk between\n\nKyoto rewards walking. Take the long way home."
        ),
        "video_embed": "",
        "published_at": now_iso(),
        "created_at": now_iso(),
    },
    {
        "id": _id(),
        "destination_id": JAPAN_ID,
        "slug": "fuji-from-the-window",
        "title": "Fuji, from the window of a slow train",
        "excerpt": "The Chureito pagoda lives up to the postcards.",
        "cover_image": "https://images.pexels.com/photos/31388903/pexels-photo-31388903.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
        "tags": ["nature", "trains"],
        "content": (
            "Some places have been photographed so many times that they've stopped "
            "feeling like real places. Mt. Fuji is one of them — you've already "
            "seen it on a hundred desktop wallpapers before you ever set foot in "
            "Japan.\n\n"
            "And yet, when the train rounds the bend and there it is, exactly as "
            "advertised, you still gasp. The mountain doesn't care about your "
            "expectations."
        ),
        "video_embed": "",
        "published_at": now_iso(),
        "created_at": now_iso(),
    },
    {
        "id": _id(),
        "destination_id": NETHERLANDS_ID,
        "slug": "amsterdam-on-a-bike",
        "title": "Amsterdam on a bike",
        "excerpt": "Almost died twice. Would do it again.",
        "cover_image": "https://images.unsplash.com/photo-1534351590666-13e3e96c5017?w=940&q=80",
        "tags": ["city", "cycling"],
        "content": (
            "Amsterdam is built for bikes the way Mumbai is built for honking. "
            "The infrastructure is honestly humbling. After three days I stopped "
            "flinching every time a tram passed."
        ),
        "video_embed": "",
        "published_at": now_iso(),
        "created_at": now_iso(),
    },
    {
        "id": _id(),
        "destination_id": ICELAND_ID,
        "slug": "ring-road-day-one",
        "title": "Ring Road, Day One",
        "excerpt": "Reykjavík in the rear-view, Seljalandsfoss ahead.",
        "cover_image": "https://images.unsplash.com/photo-1539066312326-c20fe24a44b8?w=940&q=80",
        "tags": ["nature", "road-trip", "waterfalls"],
        "content": (
            "The car is a beat-up Dacia. The weather is — let's be honest — "
            "terrible. I have never been happier."
        ),
        "video_embed": "",
        "published_at": now_iso(),
        "created_at": now_iso(),
    },
]


async def seed_if_empty(db):
    """Seed the database with placeholder content if empty."""
    if await db.page_content.count_documents({}) == 0:
        await db.page_content.insert_many(
            [INTRO_CONTENT.copy(), PROFESSIONAL_CONTENT.copy(), HOBBIES_CONTENT.copy()]
        )
    if await db.destinations.count_documents({}) == 0:
        await db.destinations.insert_many([d.copy() for d in DESTINATIONS])
    if await db.blog_posts.count_documents({}) == 0:
        await db.blog_posts.insert_many([p.copy() for p in BLOG_POSTS])


async def seed_translations_if_empty(db, bundled: dict):
    """Upsert UI translation keys from bundled JSON.
    - First boot: full seed.
    - Later boots: only inserts NEW keys (existing edits are preserved).
    bundled: { 'en': {dotted.key: value}, 'ja': {...}, 'nl': {...} }
    """
    keys = set()
    for lang_map in bundled.values():
        keys.update(lang_map.keys())
    for key in sorted(keys):
        existing = await db.translations.find_one({"key": key})
        if existing:
            continue
        doc = {"key": key}
        for lang, mapping in bundled.items():
            doc[lang] = mapping.get(key, "")
        await db.translations.insert_one(doc)

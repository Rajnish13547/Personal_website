"""Backend API tests for personal website (FastAPI + Mongo)."""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    # Fallback: read frontend .env
    with open("/app/frontend/.env") as f:
        for line in f:
            if line.startswith("REACT_APP_BACKEND_URL="):
                BASE_URL = line.split("=", 1)[1].strip()
                break
BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_USER = os.environ.get("ADMIN_USERNAME", "admin")
ADMIN_PASS = os.environ.get("ADMIN_PASSWORD", "admin")
EXPECTED_CLOUD_NAME = os.environ.get("CLOUDINARY_CLOUD_NAME", "")


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def token(session):
    r = session.post(f"{API}/auth/login", json={"username": ADMIN_USER, "password": ADMIN_PASS})
    assert r.status_code == 200, f"login failed: {r.status_code} {r.text}"
    data = r.json()
    assert "access_token" in data and isinstance(data["access_token"], str)
    return data["access_token"]


@pytest.fixture(scope="session")
def auth_headers(token):
    return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}


# ---------- Health ----------
def test_root_ok(session):
    r = session.get(f"{API}/")
    assert r.status_code == 200
    body = r.json()
    assert body.get("ok") is True


# ---------- Auth ----------
def test_login_wrong_creds(session):
    r = session.post(f"{API}/auth/login", json={"username": "wrong", "password": "wrong"})
    assert r.status_code == 401


def test_me_no_token(session):
    r = session.get(f"{API}/auth/me")
    assert r.status_code == 401


def test_me_with_token(session, auth_headers):
    r = session.get(f"{API}/auth/me", headers=auth_headers)
    assert r.status_code == 200
    assert r.json().get("username") == ADMIN_USER


# ---------- Content ----------
def test_intro_seeded(session):
    r = session.get(f"{API}/content/intro")
    assert r.status_code == 200
    data = r.json()
    assert data.get("name")
    assert data.get("bio")
    assert data.get("profile_image")
    assert isinstance(data.get("social_links"), list) and len(data["social_links"]) > 0


def test_professional_seeded(session):
    r = session.get(f"{API}/content/professional")
    assert r.status_code == 200
    data = r.json()
    assert data.get("summary")
    assert isinstance(data.get("experiences"), list) and len(data["experiences"]) >= 1


def test_hobbies_seeded(session):
    r = session.get(f"{API}/content/hobbies")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data.get("items"), list) and len(data["items"]) >= 1


def test_intro_put_requires_auth(session):
    r = session.put(f"{API}/content/intro", json={"name": "x"})
    assert r.status_code == 401


def test_intro_put_persists(session, auth_headers):
    # Get current
    cur = session.get(f"{API}/content/intro").json()
    new_tagline = f"TEST tagline {uuid.uuid4().hex[:6]}"
    payload = dict(cur)
    payload["tagline"] = new_tagline
    payload.pop("updated_at", None)
    r = session.put(f"{API}/content/intro", json=payload, headers=auth_headers)
    assert r.status_code == 200, r.text
    # GET to verify persisted
    after = session.get(f"{API}/content/intro").json()
    assert after.get("tagline") == new_tagline
    # Restore
    payload["tagline"] = cur.get("tagline", "")
    session.put(f"{API}/content/intro", json=payload, headers=auth_headers)


# ---------- Destinations ----------
def test_list_destinations_three(session):
    r = session.get(f"{API}/destinations")
    assert r.status_code == 200
    data = r.json()
    slugs = {d["slug"] for d in data}
    assert {"japan", "netherlands", "iceland"}.issubset(slugs)


def test_get_japan(session):
    r = session.get(f"{API}/destinations/japan")
    assert r.status_code == 200
    assert r.json()["name"] == "Japan"


# ---------- Posts ----------
def test_posts_seeded_5(session):
    r = session.get(f"{API}/posts")
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 5


def test_posts_filter_japan_3(session):
    r = session.get(f"{API}/posts", params={"destination_slug": "japan"})
    assert r.status_code == 200
    assert len(r.json()) == 3


def test_posts_filter_tag_temples(session):
    r = session.get(f"{API}/posts", params={"tag": "temples"})
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    assert all("temples" in p["tags"] for p in data)


def test_posts_search_tokyo(session):
    r = session.get(f"{API}/posts", params={"search": "tokyo"})
    assert r.status_code == 200
    data = r.json()
    assert len(data) >= 1
    # case-insensitive: any post should contain 'tokyo' in title/excerpt/content
    for p in data:
        blob = (p.get("title", "") + p.get("excerpt", "") + p.get("content", "")).lower()
        assert "tokyo" in blob


def test_posts_sort_reverse(session):
    newest = session.get(f"{API}/posts", params={"sort": "newest"}).json()
    oldest = session.get(f"{API}/posts", params={"sort": "oldest"}).json()
    assert [p["id"] for p in newest] == list(reversed([p["id"] for p in oldest]))


def test_posts_tags_aggregate(session):
    r = session.get(f"{API}/posts/tags")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) > 0
    sample = data[0]
    assert "tag" in sample and "count" in sample


def test_get_post_by_slug(session):
    r = session.get(f"{API}/posts/first-night-in-tokyo")
    assert r.status_code == 200
    assert r.json()["slug"] == "first-night-in-tokyo"


# ---------- Destination + Post CRUD with auth ----------
def test_destination_post_crud(session, auth_headers):
    slug = f"test-dest-{uuid.uuid4().hex[:6]}"
    r = session.post(f"{API}/destinations", json={
        "slug": slug, "name": "TEST Dest", "region": "X", "summary": "s", "cover_image": ""
    }, headers=auth_headers)
    assert r.status_code == 200, r.text
    dest = r.json()
    dest_id = dest["id"]

    # No auth
    r401 = session.post(f"{API}/destinations", json={"slug": "x", "name": "y"})
    assert r401.status_code == 401

    # Create post
    pslug = f"test-post-{uuid.uuid4().hex[:6]}"
    rp = session.post(f"{API}/posts", json={
        "destination_id": dest_id, "slug": pslug, "title": "TEST Post",
        "excerpt": "e", "tags": ["test"], "content": "c"
    }, headers=auth_headers)
    assert rp.status_code == 200, rp.text
    post_id = rp.json()["id"]

    # Update post
    ru = session.put(f"{API}/posts/{post_id}", json={
        "destination_id": dest_id, "slug": pslug, "title": "TEST Post Updated",
        "excerpt": "e", "tags": ["test"], "content": "c"
    }, headers=auth_headers)
    assert ru.status_code == 200
    assert ru.json()["title"] == "TEST Post Updated"

    # Delete post
    rd = session.delete(f"{API}/posts/{post_id}", headers=auth_headers)
    assert rd.status_code == 200

    # Delete destination
    rdd = session.delete(f"{API}/destinations/{dest_id}", headers=auth_headers)
    assert rdd.status_code == 200


# ---------- Cloudinary signature ----------
def test_cloudinary_signature_requires_auth(session):
    r = session.get(f"{API}/cloudinary/signature")
    assert r.status_code == 401


def test_cloudinary_signature_shape(session, auth_headers):
    r = session.get(f"{API}/cloudinary/signature", headers=auth_headers)
    assert r.status_code == 200, r.text
    data = r.json()
    for k in ("signature", "timestamp", "cloud_name", "api_key", "folder"):
        assert k in data and data[k] not in (None, "")
    assert data["cloud_name"] == EXPECTED_CLOUD_NAME or EXPECTED_CLOUD_NAME == ""


# ---------- UI Translations (new in iter2) ----------
def test_translations_get_shape(session):
    r = session.get(f"{API}/translations")
    assert r.status_code == 200, r.text
    data = r.json()
    # Three lang buckets present
    for lang in ("en", "ja", "nl"):
        assert lang in data, f"missing {lang} in translations"
        assert isinstance(data[lang], dict)
    # Dotted-key seeded values
    assert "nav.intro" in data["en"], f"nav.intro missing from EN keys: {list(data['en'])[:10]}"
    assert isinstance(data["en"]["nav.intro"], str)
    # JA should also have nav.intro (locale file ships JA bundle)
    assert "nav.intro" in data["ja"]


def test_translations_keys_requires_auth(session):
    r = session.get(f"{API}/translations/keys")
    assert r.status_code == 401


def test_translations_keys_admin_returns_rows(session, auth_headers):
    r = session.get(f"{API}/translations/keys", headers=auth_headers)
    assert r.status_code == 200, r.text
    data = r.json()
    assert isinstance(data, list)
    assert len(data) >= 70, f"expected 70+ keys, got {len(data)}"
    sample = data[0]
    assert "key" in sample
    # at least one of the lang fields present
    assert any(k in sample for k in ("en", "ja", "nl"))


def test_translation_put_persists(session, auth_headers):
    key = "nav.intro"
    # Get current EN
    cur = session.get(f"{API}/translations").json()
    old_en = cur["en"].get(key, "")
    new_en = f"TEST_{uuid.uuid4().hex[:6]}"
    r = session.put(
        f"{API}/translations/{key}",
        json={"values": {"en": new_en}},
        headers=auth_headers,
    )
    assert r.status_code == 200, r.text
    # GET again to verify persistence
    after = session.get(f"{API}/translations").json()
    assert after["en"][key] == new_en
    # Restore
    session.put(
        f"{API}/translations/{key}",
        json={"values": {"en": old_en}},
        headers=auth_headers,
    )


# ---------- /api/translate proxy ----------
def test_translate_no_auth(session):
    r = session.post(f"{API}/translate", json={"text": "Hi", "from_lang": "en", "to_lang": "ja"})
    assert r.status_code == 401


def test_translate_same_lang_short_circuit(session, auth_headers):
    r = session.post(
        f"{API}/translate",
        json={"text": "Hello", "from_lang": "en", "to_lang": "en"},
        headers=auth_headers,
    )
    assert r.status_code == 200
    assert r.json()["translated"] == "Hello"


def test_translate_empty_text(session, auth_headers):
    r = session.post(
        f"{API}/translate",
        json={"text": "", "from_lang": "en", "to_lang": "ja"},
        headers=auth_headers,
    )
    assert r.status_code == 200
    assert r.json()["translated"] == ""


def test_translate_en_to_ja(session, auth_headers):
    r = session.post(
        f"{API}/translate",
        json={"text": "Hello world", "from_lang": "en", "to_lang": "ja"},
        headers=auth_headers,
    )
    # MyMemory may rate-limit (502) — treat as non-critical infra
    if r.status_code == 502:
        pytest.skip(f"MyMemory upstream failure (likely rate-limit): {r.text}")
    assert r.status_code == 200, r.text
    out = r.json()
    assert "translated" in out
    assert isinstance(out["translated"], str)
    assert out["translated"].strip() != ""
    # Should differ from input (translated) unless MyMemory echoes
    assert out["translated"].lower() != "hello world"


# ---------- Per-post translations ----------
def test_post_translations_create_get(session, auth_headers):
    # Create a destination + post with translations
    slug = f"test-dest-tx-{uuid.uuid4().hex[:6]}"
    rd = session.post(
        f"{API}/destinations",
        json={"slug": slug, "name": "TEST Dest TX", "region": "X", "summary": "s"},
        headers=auth_headers,
    )
    assert rd.status_code == 200
    dest_id = rd.json()["id"]

    pslug = f"test-post-tx-{uuid.uuid4().hex[:6]}"
    payload = {
        "destination_id": dest_id,
        "slug": pslug,
        "title": "Hello",
        "excerpt": "An excerpt",
        "content": "Body text",
        "tags": ["test"],
        "title_translations": {"ja": "こんにちは", "nl": "Hallo"},
        "excerpt_translations": {"ja": "抜粋", "nl": "Uittreksel"},
        "content_translations": {"ja": "本文", "nl": "Inhoud"},
    }
    rp = session.post(f"{API}/posts", json=payload, headers=auth_headers)
    assert rp.status_code == 200, rp.text
    post_id = rp.json()["id"]

    # GET by slug verifies persistence of translation dicts
    rg = session.get(f"{API}/posts/{pslug}")
    assert rg.status_code == 200
    got = rg.json()
    assert got["title_translations"]["ja"] == "こんにちは"
    assert got["excerpt_translations"]["nl"] == "Uittreksel"
    assert got["content_translations"]["ja"] == "本文"

    # Cleanup
    session.delete(f"{API}/posts/{post_id}", headers=auth_headers)
    session.delete(f"{API}/destinations/{dest_id}", headers=auth_headers)


def test_existing_post_optional_translations(session):
    # Existing seeded post should still GET fine (translations may be empty dicts)
    r = session.get(f"{API}/posts/first-night-in-tokyo")
    assert r.status_code == 200
    data = r.json()
    assert "title_translations" in data
    assert isinstance(data["title_translations"], dict)

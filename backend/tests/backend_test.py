"""Backend API tests for Говорящий букет (FloraCode 2.1)."""
import os
import base64
import pytest
import requests

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://greeting-bot-42.preview.emergentagent.com').rstrip('/')
API = f"{BASE_URL}/api"

# Long timeout because Claude/Gemini calls can take up to 30s
TIMEOUT = 90


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ---- Health check ----
def test_root_ok(session):
    r = session.get(f"{API}/", timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert data.get("status") == "ok"
    assert "FloraCode" in data.get("version", "")


# ---- Bouquet generation (Claude) ----
@pytest.fixture(scope="session")
def generated_bouquet(session):
    payload = {
        "message": "Спасибо за поддержку, дорогой друг",
        "size": "9-11",
        "style": "метафорический",
        "tone": "дружеский",
        "tradition": "Москва",
    }
    r = session.post(f"{API}/bouquet/generate", json=payload, timeout=TIMEOUT)
    assert r.status_code == 200, f"Generate failed: {r.status_code} {r.text[:500]}"
    return r.json()


def test_bouquet_generate_structure(generated_bouquet):
    b = generated_bouquet
    assert "id" in b and isinstance(b["id"], str) and len(b["id"]) > 0
    assert b["message"] == "Спасибо за поддержку, дорогой друг"
    assert isinstance(b["description"], str) and len(b["description"]) > 20
    assert isinstance(b["plants"], list) and len(b["plants"]) >= 2
    for p in b["plants"]:
        assert set(["name", "latin", "quantity", "color", "meaning"]).issubset(p.keys())
        assert isinstance(p["quantity"], int) and p["quantity"] > 0
    assert b["total_count"] == sum(p["quantity"] for p in b["plants"])
    assert b["style"] == "метафорический"
    assert b["tone"] == "дружеский"


def test_bouquet_generate_with_advanced_params(session):
    payload = {
        "message": "С днём рождения, мама",
        "size": "5-7",
        "style": "по словам",
        "tone": "семейный",
        "shape": "круглая симметрия",
        "palette": "аналог",
        "packaging": "крафт",
        "tradition": "Москва",
    }
    r = session.post(f"{API}/bouquet/generate", json=payload, timeout=TIMEOUT)
    assert r.status_code == 200, r.text[:500]
    b = r.json()
    assert len(b["plants"]) >= 2
    # Count should be ~6 (±20% tolerance, allow broader)
    assert 3 <= b["total_count"] <= 15


# ---- Get bouquet by id, no _id leak ----
def test_get_bouquet_by_id(session, generated_bouquet):
    bid = generated_bouquet["id"]
    r = session.get(f"{API}/bouquet/{bid}", timeout=TIMEOUT)
    assert r.status_code == 200
    data = r.json()
    assert data["id"] == bid
    assert "_id" not in data
    assert data["message"] == generated_bouquet["message"]
    assert len(data["plants"]) == len(generated_bouquet["plants"])


def test_get_bouquet_not_found(session):
    r = session.get(f"{API}/bouquet/nonexistent-id-xyz", timeout=TIMEOUT)
    assert r.status_code == 404


# ---- Payment QR ----
def test_payment_qr(session, generated_bouquet):
    r = session.post(f"{API}/payment/qr",
                     json={"bouquet_id": generated_bouquet["id"], "amount": 250},
                     timeout=TIMEOUT)
    assert r.status_code == 200
    d = r.json()
    assert d["amount"] == 250
    assert "FLORACODE-PAY" in d["payload"]
    assert generated_bouquet["id"] in d["payload"]
    assert d["qr_base64"].startswith("data:image/png;base64,")
    # Validate it's valid base64 PNG
    raw_b64 = d["qr_base64"].split(",", 1)[1]
    decoded = base64.b64decode(raw_b64)
    assert decoded[:8] == b"\x89PNG\r\n\x1a\n"


# ---- Florist suggest ----
def test_florist_suggest(session):
    r = session.post(f"{API}/florist/suggest",
                     json={"inventory": "", "tradition": "Москва"},
                     timeout=TIMEOUT)
    assert r.status_code == 200, r.text[:500]
    d = r.json()
    assert isinstance(d["standard_assortment"], list)
    assert len(d["standard_assortment"]) >= 5
    assert isinstance(d["note"], str) and len(d["note"]) > 5


# ---- Bouquet preview (Gemini Nano Banana) ----
def test_bouquet_preview_image(session, generated_bouquet):
    b = generated_bouquet
    payload = {
        "bouquet_id": b["id"],
        "plants": b["plants"],
        "description": b["description"],
        "shape": "round symmetric",
        "palette": "soft pastel",
        "packaging": "kraft paper",
    }
    r = session.post(f"{API}/bouquet/preview", json=payload, timeout=120)
    assert r.status_code == 200, f"Preview failed: {r.status_code} {r.text[:500]}"
    d = r.json()
    assert d["image_base64"].startswith("data:image/")
    raw_b64 = d["image_base64"].split(",", 1)[1]
    decoded = base64.b64decode(raw_b64)
    assert len(decoded) > 1000  # real image, not empty

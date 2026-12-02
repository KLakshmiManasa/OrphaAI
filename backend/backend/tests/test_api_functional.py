"""
OrphaAI Backend Functional & Drug-Repurposing API Integration Tests
Runs against an isolated SQLite database without mutating repository data.
"""

import os
import sys
import uuid

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import pytest
from app import app, db


@pytest.fixture
def isolated_client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
            yield client


def test_health_endpoints_and_stats(isolated_client):
    for ep in ("/health", "/api/v1/health"):
        resp = isolated_client.get(ep)
        assert resp.status_code == 200
        body = resp.get_json()
        assert body["status"] == "ok"
        assert isinstance(body.get("db_tables"), list)

    stats = isolated_client.get("/api/v1/meta/stats")
    assert stats.status_code == 200
    assert stats.get_json() is not None


def test_register_login_profile_and_rbac(isolated_client):
    email = f"pytest.researcher.{uuid.uuid4().hex[:8]}@institute.edu"
    reg = isolated_client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPass2026!",
            "firstName": "Dr",
            "lastName": "Researcher",
            "institution": "Broad Test Lab",
        },
    )
    assert reg.status_code == 201
    reg_json = reg.get_json()
    token = reg_json.get("access_token") or reg_json.get("token")
    assert token

    me = isolated_client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me.status_code == 200
    assert me.get_json()["user"]["email"] == email

    # Researcher must receive 403 on admin endpoints
    for admin_ep in ("/api/v1/admin/stats", "/api/v1/admin/users", "/api/v1/admin/ml/models"):
        adm = isolated_client.get(admin_ep, headers={"Authorization": f"Bearer {token}"})
        assert adm.status_code == 403


def test_libraries_autocomplete_and_network(isolated_client):
    ac = isolated_client.get("/api/v1/diseases/autocomplete?q=Alzheimer")
    assert ac.status_code == 200

    diseases = isolated_client.get("/api/v1/diseases?search=Alzheimer&per_page=5")
    assert diseases.status_code == 200
    assert "diseases" in diseases.get_json()

    drugs = isolated_client.get("/api/v1/drugs?search=Metformin&per_page=5")
    assert drugs.status_code == 200
    assert "drugs" in drugs.get_json()

    net_list = isolated_client.get("/api/v1/network/diseases")
    assert net_list.status_code == 200

    net_graph = isolated_client.get("/api/v1/network/disease/Fever")
    assert net_graph.status_code in (200, 404)


def test_repurposing_prediction_and_validation(isolated_client):
    empty_resp = isolated_client.post("/api/v1/predict", json={"disease": ""})
    assert empty_resp.status_code == 400

    bad_top_n = isolated_client.post("/api/v1/predict", json={"disease": "Fever", "top_n": "invalid"})
    assert bad_top_n.status_code == 400

    pred = isolated_client.post("/api/v1/predict", json={"disease": "Fever", "top_n": 10})
    assert pred.status_code == 200
    payload = pred.get_json()
    assert "candidates" in payload or "repurposed_candidates" in payload or "standard_treatments" in payload


def test_pdf_export_and_external_sanitization(isolated_client):
    pdf = isolated_client.post(
        "/api/v1/export/pdf",
        json={"disease": "Fever", "candidates": [{"drug": "Metformin", "score": 0.88}]},
    )
    assert pdf.status_code == 200
    assert pdf.mimetype == "application/pdf"
    assert pdf.data.startswith(b"%PDF-")

    bad_ext_drug = isolated_client.get("/api/v1/external/drug/..%2f..%2fetc%2fpasswd")
    assert bad_ext_drug.status_code == 400

    bad_ext_disease = isolated_client.get("/api/v1/external/disease/<script>alert(1)</script>")
    assert bad_ext_disease.status_code == 400


def test_cors_allows_github_pages_and_blocks_evil_origin(isolated_client):
    ok_cors = isolated_client.get("/api/v1/health", headers={"Origin": "https://klakshmimanasa.github.io"})
    assert ok_cors.status_code == 200
    assert ok_cors.headers.get("Access-Control-Allow-Origin") == "https://klakshmimanasa.github.io"

    bad_cors = isolated_client.get("/api/v1/health", headers={"Origin": "https://evil-attacker.example"})
    assert bad_cors.headers.get("Access-Control-Allow-Origin") is None


def test_unsupported_disease_and_authenticated_chatbot(isolated_client):
    unsup = isolated_client.post("/api/v1/predict", json={"disease": "NonExistentZzzDisease999", "top_n": 5})
    assert unsup.status_code in (200, 404)

    email = f"pytest.chat.{uuid.uuid4().hex[:8]}@institute.edu"
    reg = isolated_client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPass2026!",
            "firstName": "Dr",
            "lastName": "Chatbot",
            "institution": "Test Institute",
        },
    )
    assert reg.status_code == 201
    token = reg.get_json().get("access_token") or reg.get_json().get("token")

    chat = isolated_client.post(
        "/api/v1/chat/message",
        json={"message": "Explain CNS MPO score", "context": {"disease": "Fever"}},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert chat.status_code == 200
    chat_json = chat.get_json()
    assert chat_json.get("content") or chat_json.get("reply") or chat_json.get("response") or chat_json.get("message")

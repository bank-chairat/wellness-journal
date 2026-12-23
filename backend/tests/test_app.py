"""Run with: python -m pytest   (inside backend/). No key and no network needed.

To test on PostgreSQL, set TEST_DATABASE_URI to an empty database.
"""
import os
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parent.parent))
import ai  # noqa: E402
from app import create_app  # noqa: E402


@pytest.fixture
def site(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    return create_app(os.environ.get("TEST_DATABASE_URI") or "sqlite:///:memory:").test_client()


def join(site):
    return {"X-Journal": site.post("/api/people").json["id"]}


def write(site, me, text="Good day", feeling="happy", about="rest"):
    return site.post("/api/entries", headers=me, json={"text": text, "feeling": feeling, "about": about})


def test_write_change_trash_and_put_back(site):
    me = join(site)
    entry = write(site, me).json
    assert entry["feeling"] == "happy"
    url = f"/api/entries/{entry['id']}"
    assert site.patch(url, headers=me, json={"feeling": "calm", "star": True}).json["star"]
    site.patch(url, headers=me, json={"trashed": True})
    book = site.get("/api/journal", headers=me).json
    assert (len(book["entries"]), len(book["trash"])) == (0, 1)
    site.patch(url, headers=me, json={"trashed": False})
    assert site.get("/api/journal", headers=me).json["entries"][0]["feeling"] == "calm"
    site.patch(url, headers=me, json={"trashed": True})
    assert site.delete("/api/trash", headers=me).status_code == 204
    assert site.get("/api/journal", headers=me).json["trash"] == []


def test_one_person_cannot_reach_another(site):
    me, other = join(site), join(site)
    entry = write(site, me).json
    assert site.get("/api/journal", headers=other).json["entries"] == []
    assert site.patch(f"/api/entries/{entry['id']}", headers=other, json={"star": True}).status_code == 404
    assert site.get("/api/journal").status_code == 401


def test_bad_input_is_refused(site):
    me = join(site)
    assert write(site, me, text="  ").status_code == 400
    assert write(site, me, feeling="bored").status_code == 400
    assert site.post("/api/entries", headers=me, data="nope").status_code == 400


def test_model_answers_are_checked(site, monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test")
    monkeypatch.setattr(ai, "ask", lambda *a: {"feeling": "Melancholic", "about": "The Exams."})
    me = join(site)
    entry = write(site, me).json
    assert (entry["feeling"], entry["about"]) == ("calm", "the exams")
    monkeypatch.setattr(ai, "ask", lambda *a: {"text": "Tell me more.", "entry": 99})
    assert site.post("/api/talk", headers=me, json={"text": "Hi"}).json == {"text": "Tell me more.", "id": None, "quote": None}
    monkeypatch.setattr(ai, "ask", lambda *a: {"text": "Like that day.", "entry": 0})
    assert site.post("/api/talk", headers=me, json={"text": "Hi"}).json["id"] == entry["id"]


def test_nothing_is_saved_when_the_model_fails(site, monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test")

    def broken(*a):
        raise RuntimeError("down")
    monkeypatch.setattr(ai, "ask", broken)
    me = join(site)
    assert write(site, me).status_code == 502
    assert site.post("/api/talk", headers=me, json={"text": "Hi"}).status_code == 502
    book = site.get("/api/journal", headers=me).json
    assert (book["entries"], book["talk"]) == ([], [])


def test_a_crisis_never_reaches_the_model(site, monkeypatch):
    monkeypatch.setenv("GROQ_API_KEY", "test")
    monkeypatch.setattr(ai, "ask", lambda *a: pytest.fail("asked the model"))
    me = join(site)
    assert write(site, me, text="I feel suicidal").json["heavy"]
    assert site.post("/api/talk", headers=me, json={"text": "I want to die"}).json == {"help": True}

"""The journal's server: it stores entries, asks the model about them, and serves the page."""
import os
import re
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, abort, jsonify, request
from sqlalchemy import text as sql

import ai
from models import Entry, Message, User, db

PAGE = Path(__file__).parent.parent / "demo" / "index.html"
LIMIT = 20_000  # characters in one entry or message


def create_app(database=None):
    app = Flask(__name__)
    uri = database or os.environ.get("DATABASE_URI") or "sqlite:///journal.db"
    # Name the driver, because which one is the default depends on the SQLAlchemy version.
    app.config["SQLALCHEMY_DATABASE_URI"] = re.sub(r"^postgres(ql)?://", "postgresql+psycopg2://", uri)
    # Hosted databases drop quiet connections, so check one before using it.
    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True}
    app.config["MAX_CONTENT_LENGTH"] = 1_000_000
    db.init_app(app)
    with app.app_context():
        db.create_all()
        if db.engine.dialect.name == "postgresql":
            # Supabase also offers its tables over a public web API. This closes that door:
            # only the server, which owns the tables, can read them.
            for table in db.metadata.sorted_tables:
                db.session.execute(sql(f'ALTER TABLE "{table.name}" ENABLE ROW LEVEL SECURITY'))
            db.session.commit()

    def person():
        """There is no login yet: the random id kept in the browser says whose journal this is."""
        return db.session.get(User, request.headers.get("X-Journal", "")) or abort(401)

    def body():
        data = request.get_json(silent=True)
        return data if isinstance(data, dict) else abort(400)

    def words(data, key, needed=True):
        value = data.get(key, "")
        if not isinstance(value, str) or len(value) > LIMIT or (needed and not value.strip()):
            abort(400)
        return value.strip()

    def entries_of(user, trashed=False):
        return Entry.query.filter_by(user_id=user.id, trashed=trashed).order_by(Entry.created_at.desc())

    @app.get("/")
    def page():
        # The same file works alone as a demo. This line tells it that a server is here.
        return PAGE.read_text(encoding="utf-8").replace("<!--server-->", '<script>window.JOURNAL_API="/api"</script>', 1)

    @app.post("/api/people")
    def join():
        user = User()
        db.session.add(user)
        db.session.commit()
        return jsonify(id=user.id), 201

    @app.get("/api/journal")
    def journal():
        user = person()
        talk = Message.query.filter_by(user_id=user.id).order_by(Message.id)
        return jsonify(ai=ai.ready(), entries=[e.to_json() for e in entries_of(user)],
                       trash=[e.to_json() for e in entries_of(user, True)], talk=[m.to_json() for m in talk])

    @app.post("/api/entries")
    def write():
        user, data = person(), body()
        text = words(data, "text")
        if ai.is_crisis(text):
            feeling, about = "sad", "the day"
        elif ai.ready():
            topics = {e.about for e in entries_of(user).limit(60)}
            feeling, about = ai.read_entry(text, sorted(topics))
        else:
            # With no key, the page reads the entry itself and sends what it found.
            feeling, about = data.get("feeling"), words(data, "about")[:40]
            if feeling not in ai.FEELINGS:
                abort(400)
        entry = Entry(user_id=user.id, text=text, prompt=words(data, "prompt", False), feeling=feeling, about=about)
        db.session.add(entry)
        db.session.commit()
        return jsonify(entry.to_json()), 201

    @app.patch("/api/entries/<id>")
    def change(id):
        entry = Entry.query.filter_by(id=id, user_id=person().id).first_or_404()
        data = body()
        if "feeling" in data:
            if data["feeling"] not in ai.FEELINGS:
                abort(400)
            entry.feeling = data["feeling"]
        for key in ("star", "trashed"):
            if key in data:
                setattr(entry, key, data[key] is True)
        db.session.commit()
        return jsonify(entry.to_json())

    @app.delete("/api/trash")
    def empty_trash():
        Entry.query.filter_by(user_id=person().id, trashed=True).delete()
        db.session.commit()
        return "", 204

    @app.post("/api/prompts")
    def prompts():
        person()
        text = words(body(), "text", False)
        if not ai.ready() or ai.is_crisis(text):
            abort(409)
        return jsonify(prompts=ai.prompts_for(text))

    @app.post("/api/talk")
    def talk():
        user, data = person(), body()
        text = words(data, "text")
        past = Message.query.filter_by(user_id=user.id, help=False).order_by(Message.id.desc()).limit(20).all()[::-1]
        if ai.is_crisis(text):
            answer = Message(user_id=user.id, mine=False, help=True)
        elif ai.ready():
            history = [{"role": "user" if m.mine else "assistant", "content": m.text} for m in past]
            said, entry = ai.reply([*history, {"role": "user", "content": text}], entries_of(user).limit(30).all())
            answer = Message(user_id=user.id, mine=False, text=said, entry_id=entry and entry.id, quote=entry and first_line(entry.text))
        else:
            found = data.get("reply") if isinstance(data.get("reply"), dict) else abort(400)
            entry = Entry.query.filter_by(id=str(found.get("id")), user_id=user.id).first()
            answer = Message(user_id=user.id, mine=False, text=words(found, "text"), entry_id=entry and entry.id, quote=entry and first_line(entry.text))
        db.session.add(Message(user_id=user.id, mine=True, text=text))
        db.session.flush()
        db.session.add(answer)
        db.session.commit()
        return jsonify(answer.to_json())

    @app.delete("/api/talk")
    def start_over():
        Message.query.filter_by(user_id=person().id).delete()
        db.session.commit()
        return "", 204

    @app.errorhandler(Exception)
    def failed(error):
        code = getattr(error, "code", None)
        code = code if isinstance(code, int) and 400 <= code < 600 else 502
        if code == 502:
            # Only the type: the message could hold something from the journal.
            app.logger.error("%s failed: %s", request.path, type(error).__name__)
        return jsonify(error="Something went wrong"), code

    return app


def first_line(text):
    return re.split(r"(?<=[.!?])\s", text)[0][:160]


if __name__ == "__main__":
    load_dotenv()
    create_app().run(host="127.0.0.1", port=int(os.environ.get("PORT", 5001)))

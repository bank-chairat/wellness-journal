"""What gets stored: people, their entries, and their conversation."""
import uuid
from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy

from ai import is_crisis

db = SQLAlchemy()


def new_id():
    return str(uuid.uuid4())


def now():
    # Stored in UTC without a zone, which SQLite and Postgres both keep as it is.
    return datetime.now(timezone.utc).replace(tzinfo=None)


class User(db.Model):
    __tablename__ = "people"
    id = db.Column(db.String(36), primary_key=True, default=new_id)
    created_at = db.Column(db.DateTime, default=now, nullable=False)


class Entry(db.Model):
    __tablename__ = "entries"
    id = db.Column(db.String(36), primary_key=True, default=new_id)
    user_id = db.Column(db.ForeignKey("people.id", ondelete="CASCADE"), index=True, nullable=False)
    created_at = db.Column(db.DateTime, default=now, nullable=False)
    text = db.Column(db.Text, nullable=False)
    prompt = db.Column(db.Text, default="", nullable=False)
    feeling = db.Column(db.String(20), nullable=False)
    about = db.Column(db.String(40), nullable=False)
    star = db.Column(db.Boolean, default=False, nullable=False)
    trashed = db.Column(db.Boolean, default=False, nullable=False)

    def to_json(self):
        return {
            "id": self.id,
            "at": int(self.created_at.replace(tzinfo=timezone.utc).timestamp() * 1000),
            "text": self.text, "prompt": self.prompt, "feeling": self.feeling, "about": self.about,
            "star": self.star, "heavy": is_crisis(self.text),
        }


class Message(db.Model):
    __tablename__ = "messages"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.ForeignKey("people.id", ondelete="CASCADE"), index=True, nullable=False)
    mine = db.Column(db.Boolean, nullable=False)
    text = db.Column(db.Text, default="", nullable=False)
    help = db.Column(db.Boolean, default=False, nullable=False)
    entry_id = db.Column(db.String(36))
    quote = db.Column(db.Text)

    def to_json(self):
        if self.mine:
            return {"me": True, "text": self.text}
        if self.help:
            return {"help": True}
        return {"text": self.text, "id": self.entry_id, "quote": self.quote}

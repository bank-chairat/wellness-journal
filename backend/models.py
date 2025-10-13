import uuid                                         # to generate new uuid values
from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.dialects.postgresql import UUID     # to get UUID column types 


import sqlalchemy as sa

class FlexUUID(sa.types.TypeDecorator):
  """UUID column that also accepts strings (routes pass user_id as a string)."""
  impl = sa.Uuid
  cache_ok = True

  def process_bind_param(self, value, dialect):
    if isinstance(value, str):
      return uuid.UUID(value)
    return value

db = SQLAlchemy()

# users model 
class Users(db.Model):
  __tablename__ = 'users'

  id = db.Column(FlexUUID(), primary_key=True, default=uuid.uuid4)
  username = db.Column(db.String, nullable=True)
  created_at = db.Column(db.DateTime, default=datetime.utcnow)

# journal entries model
class JournalEntries(db.Model):
  __tablename__ = 'journal_entries'

  id = db.Column(FlexUUID(), primary_key=True, default=uuid.uuid4)
  user_id = db.Column(FlexUUID(), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
  original_text = db.Column(db.Text, nullable=False)
  summary_text = db.Column(db.Text, nullable=False)
  emotion_label = db.Column(db.Text, nullable=False, default='undetected emotions')
  emotion_causes = db.Column(db.Text, nullable=False, default='unknown causes')
  created_at = db.Column(db.DateTime, default=datetime.utcnow)
  starred = db.Column(db.Boolean, default=False)

# chat model
class Chat(db.Model):
    __tablename__ = 'chat'

    id = db.Column(FlexUUID(), primary_key=True, default=uuid.uuid4)
    user_id = db.Column(FlexUUID(), db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False)
    sender = db.Column(db.String, nullable=False, default='user')  # e.g., 'user' or 'ai'
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
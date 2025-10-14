"""Fill the LOCAL dev database with sample journal entries so the frontend has data to show.

Usage (inside backend/, with the venv active):
    python seed.py <user_id>

Get <user_id> from the browser console on http://localhost:3000:
    JSON.parse(localStorage.getItem('guest_user')).id

Safe to run more than once: it first deletes entries it created earlier (marked with SEED_TAG).
Only use this with the local sqlite database, never with a real one.
"""
import os, sys, uuid, random
from datetime import datetime, timedelta, timezone
from dotenv import load_dotenv

load_dotenv()
if "sqlite" not in (os.environ.get("DATABASE_URI") or ""):
    sys.exit("Refusing to seed: DATABASE_URI is not a local sqlite database.")
if len(sys.argv) < 2:
    sys.exit("Usage: python seed.py <user_id>   (see the top of this file for how to get it)")

from app import create_app
from models import db, Users, JournalEntries

SEED_TAG = "​"  # invisible marker at the end of seeded entries, so re-runs can clean up
random.seed(7)

# (original text, short summary, emotion, cause)
SAMPLES = [
    ("Finally finished the circuits lab report. It took way longer than I expected because the oscilloscope readings kept drifting, but I figured out it was a loose ground. Feels good to have it done.",
     "I finished my circuits lab report after fixing a loose ground, and I feel relieved.", "relieved", "school"),
    ("Hit a new bench PR today. 3 plates felt light for the first rep. The gym is the one place where my head goes quiet.",
     "I hit a new bench press record and felt calm and strong at the gym.", "proud", "gym"),
    ("Called my mom tonight. It's hard being this far from home, the time difference makes it worse. I miss the food more than I want to admit.",
     "I called my mom and felt homesick being so far from home.", "sad", "family"),
    ("Midterm tomorrow and I don't feel ready. I keep rereading the same notes instead of doing practice problems.",
     "I feel anxious and unprepared for tomorrow's midterm.", "fear", "exams"),
    ("Spent the whole afternoon debugging and it turned out to be one missing await. Annoyed at myself but also kind of laughing about it.",
     "I lost an afternoon to a missing await and felt frustrated but amused.", "frustration", "coding"),
    ("Went to Reading Terminal with friends after class. Didn't talk about school once. Needed that.",
     "I spent a relaxed afternoon with friends at Reading Terminal and felt happy.", "happy", "friends"),
    ("Slept four hours. Everything today felt heavy and slow. I need to stop pushing work to midnight.",
     "I slept badly and felt drained all day.", "sadness", "sleep"),
    ("Got the internship interview email! Nervous but mostly excited. Going to prep this weekend.",
     "I got an internship interview and feel excited and a little nervous.", "excitement", "career"),
    ("Training felt off, numbers went down. Trying not to read too much into one bad session.",
     "I had a weak training session and tried not to be discouraged.", "frustrated", "gym"),
    ("Quiet day. Did my readings, cooked, went for a walk along the Schuylkill. Nothing special, and that was fine.",
     "I had a calm, ordinary day and felt content.", "neutral", "routine"),
    ("The grokking runs finally showed the plateau I was looking for. Stayed up too late watching the curves.",
     "My experiment finally showed the result I expected, and I felt excited.", "joy", "research"),
    ("Group project teammate went silent again two days before the deadline. Ended up doing their part.",
     "A teammate disappeared before a deadline and I felt angry doing their work.", "anger", "school"),
    ("Long call with my little brother about his exams. Proud of how hard he's working.",
     "I talked with my brother about his exams and felt proud of him.", "love", "family"),
    ("Exam went better than I thought. Two problems I practiced last night showed up almost exactly.",
     "My exam went well and I felt relieved and hopeful.", "hopeful", "exams"),
]

app = create_app()
with app.app_context():
    user_id = uuid.UUID(sys.argv[1])
    if not db.session.get(Users, user_id):
        db.session.add(Users(id=user_id, username="bank"))

    # remove earlier seeded entries for this user
    old = [e for e in JournalEntries.query.filter_by(user_id=user_id).all() if e.original_text.endswith(SEED_TAG)]
    for e in old:
        db.session.delete(e)

    now = datetime.now(timezone.utc).replace(tzinfo=None)
    # one entry every day for the last 12 days (gives a streak), then scattered entries over ~5 weeks
    days = list(range(0, 12)) + [14, 15, 17, 20, 22, 23, 26, 29, 31, 34]
    for i, d in enumerate(days):
        text, summary, emotion, cause = SAMPLES[i % len(SAMPLES)]
        when = now - timedelta(days=d, hours=random.randint(0, 10), minutes=random.randint(0, 59))
        db.session.add(JournalEntries(
            user_id=user_id,
            original_text=text + SEED_TAG * (i + 1),  # unique per entry (the archive groups identical texts)
            summary_text=summary,
            emotion_label=emotion,
            emotion_causes=cause,
            created_at=when,
            starred=(i % 6 == 0),
        ))
    db.session.commit()
    print(f"Seeded {len(days)} sample entries for user {user_id} (removed {len(old)} old ones).")

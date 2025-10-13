"""Demo mode: canned AI answers so the app can be shown without a Groq key.

Turned on when DEMO_AI=1 is in .env, or when there is no GROQ_API_KEY.
The answers are picked from keywords in what you type. They are NOT real AI output.
"""
import os
import random

# keyword -> (emotion, cause); first match wins
RULES = [
    (("exam", "midterm", "final", "test", "quiz"), ("anxious", "exams")),
    (("class", "lab", "homework", "assignment", "professor", "report"), ("frustrated", "school")),
    (("gym", "lift", "bench", "squat", "workout", "run"), ("proud", "gym")),
    (("mom", "dad", "family", "brother", "sister", "home"), ("love", "family")),
    (("friend", "party", "hang", "dinner", "laugh"), ("happy", "friends")),
    (("sleep", "tired", "exhausted"), ("sadness", "sleep")),
    (("code", "bug", "debug", "project"), ("frustration", "coding")),
    (("intern", "job", "interview", "career"), ("excitement", "career")),
    (("sad", "lonely", "cry", "miss"), ("sad", "loneliness")),
    (("angry", "mad", "annoyed"), ("anger", "conflict")),
    (("good", "great", "happy", "fun", "amazing", "love"), ("happy", "a good day")),
]

PROMPTS = [
    "What made this moment stand out from the rest of your day?",
    "If you could tell your past self one thing about this, what would it be?",
    "What is one small thing you could do tomorrow to feel this way again, or to feel better?",
    "Who would you want to share this with, and why?",
    "What did this teach you about what you need right now?",
]

REPLIES = [
    "It sounds like a lot has been on your mind lately. Looking back at your entries, you tend to feel your best after time at the gym or with friends. What do you think helped most this week?",
    "That makes sense. In your journal you mentioned feeling stretched thin around exams, but you also wrote about getting through them. What would you tell yourself before the next one?",
    "I hear you. You've written about missing home a few times. Is there a small way you could feel closer to your family this week, like a call or cooking something from home?",
    "That's worth celebrating. You've been consistent for 12 days in a row now. What has kept you coming back to write?",
]


def analyze(text):
    low = text.lower()
    # pick the rule with the most keyword hits (ties go to the earlier rule)
    best, emotion, cause = 0, "neutral", "daily life"
    for words, result in RULES:
        hits = sum(low.count(w) for w in words)
        if hits > best:
            best, (emotion, cause) = hits, result
    feel = {"love": "loved", "sadness": "sad", "frustration": "frustrated", "excitement": "excited"}.get(emotion, emotion)
    summary = f"I wrote about {cause} today, and overall I felt {feel}."
    return f"1. {emotion}\n2. {cause}\n3. {summary}"


class _Msg:
    def __init__(self, content):
        self.content = content


class _Choice:
    def __init__(self, content):
        self.message = _Msg(content)


class _Completion:
    def __init__(self, content):
        self.choices = [_Choice(content)]


class _Completions:
    def create(self, messages, model=None, **kwargs):
        last = messages[-1]["content"] if messages else ""
        if "Please analyze the following journal entry" in last:
            entry = last.split("use I instead of the user.", 1)[-1]
            return _Completion(analyze(entry))
        if "Generate 3 thought-provoking journal prompts" in last:
            return _Completion("\n".join(f"{i}. {p}" for i, p in enumerate(random.sample(PROMPTS, 3), 1)))
        n = sum(1 for m in messages if m.get("role") == "assistant")
        return _Completion(REPLIES[n % len(REPLIES)])


class _Chat:
    completions = _Completions()


class DemoClient:
    chat = _Chat()


def make_client():
    key = os.environ.get("GROQ_API_KEY")
    if os.environ.get("DEMO_AI") == "1" or not key:
        print("AI DEMO MODE: answers are canned, not from Groq")
        return DemoClient()
    from groq import Groq
    return Groq(api_key=key)

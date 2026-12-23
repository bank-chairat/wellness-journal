# Wellness journal

A journal that lives in a pixel meadow. Write an entry, and a language model finds the feeling in it and what it was about. Every entry grows a flower in the color of that feeling, and you can talk things through with a chat that points back to what you really wrote.

It works like a small desktop, with windows you can move, resize and stack.

It is a portfolio project, not a medical service.

![The journal's desktop, with a writing window open over a meadow of pixel flowers](docs/journal.png)

## Try it

Open `demo/index.html` in a browser. Nothing to install. The demo has made-up entries and scripted replies, and it forgets what you write when you refresh.

## What it does

- Write. Get the feeling and the topic, and correct the feeling if it's wrong. If you're stuck, ask for a prompt.
- Entries. Search, star and reread. Clicking a flower opens that day in its own window.
- Mood. A chart of the last five weeks, and what tends to lift you up or bring you down, worked out from your entries.
- Talk. A chat that can quote your past entries and open them.
- Calendar. Click the clock to see each day in the color of its feeling.
- Trash. Deleted entries can be put back.

If an entry or a message sounds like someone may be in danger, the journal shows a helpline and doesn't send that text to the model. It checks for a list of phrases, so it can miss some.

## Run the full app

This starts the journal and its own PostgreSQL. You need [Docker](https://www.docker.com/products/docker-desktop/).

```bash
git clone https://github.com/bank-chairat/wellness-journal
cd wellness-journal
docker compose up
```

Then open http://localhost:5001. Entries stay in PostgreSQL after you stop it. It works without an AI key, with scripted replies.

To turn on the AI, copy `backend/.env.example` to `.env` in the main folder, add a [Groq](https://console.groq.com) key, and start it again. To use Supabase instead of the included database, put its address there too.

## Run it without Docker

You need Python 3.10 or newer.

```bash
git clone https://github.com/bank-chairat/wellness-journal
cd wellness-journal/backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python app.py
```

Then open http://localhost:5001. Entries are saved in a local SQLite file.

Here, `.env` goes in the `backend` folder. Git ignores `.env` in both places, so your keys stay on your computer.

## Change it

The page is React, built into one file with esbuild. You need Node.js 20 or newer.

```bash
cd frontend
npm install
npm run dev
```

This rebuilds the page each time you save. Refresh the browser to see it.

| Command | Where | What it does |
|---|---|---|
| `npm run build` | `frontend` | Builds `demo/index.html`, which the server also uses |
| `npm test` | `frontend` | Tests the scripted reader |
| `python -m pytest` | `backend` | Tests the server, with no key needed |

## Where things are

| Path | What's in it |
|---|---|
| `frontend/src/app.jsx` | The desktop and every app on it |
| `frontend/src/window.jsx` | Dragging, resizing and stacking windows |
| `frontend/src/meadow.jsx` | The flowers and where they grow |
| `frontend/src/store.js` | Chooses between the server and the demo |
| `backend/app.py` | The server and its routes |
| `backend/ai.py` | Every call to the language model, and the checks on its answers |
| `backend/models.py` | What the database stores |
| `compose.yaml` | The full app with PostgreSQL |

## What it can't do yet

There is no login. A random id in your browser says which journal is yours, so clearing the browser's data loses access to it, and anyone with that id can read it. Run it on your own computer, not as a public site.

## Before this version

The first version, from March to October 2025, is the first commit in this repo and is tagged `v1`. To look at it, run `git checkout v1`, and `git checkout main` to come back.

// The demo's stand-in for the AI. It looks for words; with the server and a key, a language model reads entries instead. See store.js.
const has = (t, words) => words.filter((w) => new RegExp(`\\b${w}`, "i").test(t)).length

const FEEL = [
  ["anxious", ["anxious", "nervous", "worr", "scared", "afraid", "stress", "panic", "not ready", "overwhelm"]],
  ["angry", ["angry", "furious", "mad at", "hate", "unfair", "rage"]],
  ["frustrated", ["frustrat", "annoy", "stuck", "kept failing", "waste", "went silent"]],
  ["tired", ["tired", "exhaust", "drained", "slept (badly|four|three|two)", "no sleep", "heavy and slow", "burn(ed|t) out"]],
  ["sad", ["sad", "lonely", "cry", "cried", "miss (home|him|her|them|my)", "homesick", "hurt", "down today", "lost"]],
  ["proud", ["proud", "new pr", "record", "nailed", "figured (it )?out", "finally (got|did|made)", "did it"]],
  ["excited", ["excited", "can.?t wait", "interview email", "got the", "thrilled"]],
  ["relieved", ["relie(f|ved)", "finally (done|over|finished)", "good to have it done", "better than i thought"]],
  ["loved", ["love", "my (mom|mother|dad|brother|sister|partner|girlfriend|boyfriend)", "hug", "cared for"]],
  ["hopeful", ["hope", "looking forward", "getting better", "starting to"]],
  ["calm", ["calm", "quiet", "peace", "slow day", "walk", "that was fine", "nothing special"]],
  ["happy", ["happy", "great", "good day", "fun", "laugh", "amazing", "smil", "best"]],
]
const ABOUT = [
  ["exams", ["exam", "midterm", "final(s)?\\b", "quiz", "test"]], ["school", ["class", "lab", "homework", "professor", "report", "assignment", "deadline", "group project"]],
  ["the gym", ["gym", "bench", "squat", "lift", "training", "workout", "deadlift"]], ["family", ["mom", "dad", "brother", "sister", "family", "home"]],
  ["friends", ["friend", "party", "hung out", "roommate"]], ["sleep", ["sleep", "slept", "tired", "midnight"]], ["work", ["job", "intern", "interview", "career", "boss"]],
  ["coding", ["code", "coding", "bug", "debug", "await", "deploy"]], ["love", ["partner", "girlfriend", "boyfriend", "date"]], ["rest", ["walk", "cooked", "read", "rain", "movie", "park"]],
]
const best = (table, t) => table.map(([n, w]) => [n, has(t, w)]).sort((a, b) => b[1] - a[1])[0]

// Keep this the same as CRISIS in backend/ai.py.
export const CRISIS = /\b(kill (myself|me)|suicid|end (my life|it all)|want to die|don.?t want to (live|be alive|be here)|hurt(ing)? myself|self.?harm|better off without me)/i

export function readEntry(text) {
  const [f, n] = best(FEEL, text)
  const [a, m] = best(ABOUT, text)
  return { feeling: n ? f : "calm", about: m ? a : "the day" }
}

export function promptsFor(text) {
  const { about } = readEntry(text)
  const own = {
    exams: "What would you tell a friend who had this exam?", school: "Which part of this was actually yours to fix?", "the gym": "What did training give you today besides the numbers?",
    family: "What would you say to them if they were in the room?", friends: "Which moment with them do you want to keep?", sleep: "What kept you up, and does it still matter?",
    work: "What would make this worth it, even if it goes badly?", coding: "What did getting stuck teach you?",
  }[text.trim() ? about : ""]
  const more = ["What is still on your mind from today?", "What was the best five minutes of today?", "What felt heavier than it should have?", "What do you need more of this week?", "Who made today easier?", "What are you putting off, and why?"]
  const k = (text.length * 7 + new Date().getMinutes()) % more.length
  return [own, more[k], more[(k + 1) % 6], more[(k + 2) % 6]].filter(Boolean).slice(0, 3)
}

const day = (t) => new Date(t).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
/** A reply that points back to something the person really wrote. */
export function reply(text, entries, turn) {
  const { feeling, about } = readEntry(text)
  const same = entries.filter((e) => e.about === about)
  const past = same[turn % Math.max(1, same.length)]
  const known = best(FEEL, text)[1] > 0
  const low = ["anxious", "angry", "frustrated", "tired", "sad"].includes(feeling)
  if (past) {
    const line = past.text.split(/(?<=[.!?])\s/)[0]
    return { text: `${low ? "That sounds hard." : known ? "I like hearing that." : "I'm listening."} You also wrote about ${about} on ${day(past.at)}, and you felt ${past.feeling}. ${low ? "What helped that time, even a little?" : "How does it feel now?"}`, quote: line, id: past.id }
  }
  const good = entries.filter((e) => ["happy", "proud", "calm", "loved"].includes(e.feeling))[turn % 5]
  if (low && good) return { text: `Thank you for telling me. On ${day(good.at)} you felt ${good.feeling}, and it was about ${good.about}. Is there a small piece of that you could have today?`, quote: good.text.split(/(?<=[.!?])\s/)[0], id: good.id }
  return { text: ["Tell me a bit more. What happened right before you felt that way?", "What part of that matters most to you?", "If today had a title, what would it be?"][turn % 3] }
}

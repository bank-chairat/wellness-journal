// Where entries live. With the server they are kept in its database and read by a language
// model. Without it (the demo) they stay in memory and reader.js stands in for the model.
import { CRISIS, promptsFor, readEntry, reply } from "./reader"
import { sample } from "./sample"

const wait = () => new Promise((r) => setTimeout(r, 900))
const guess = (text) => (CRISIS.test(text) ? { feeling: "sad", about: "the day", heavy: true } : { ...readEntry(text), heavy: false })

const demo = {
  mode: "demo",
  load: async () => ({ entries: sample(), trash: [], talk: [] }),
  write: async (text, prompt) => { await wait(); return { id: `e${Date.now()}`, at: Date.now(), text, prompt, star: false, ...guess(text) } },
  change: async () => {},
  emptyTrash: async () => {},
  prompts: async (text) => promptsFor(text),
  talk: async (text, entries, turn) => { await wait(); return CRISIS.test(text) ? { help: true } : reply(text, entries, turn) },
  startOver: async () => {},
}

function server(api) {
  let id = null
  let talking = Promise.resolve()
  const call = async (method, path, data) => {
    const r = await fetch(api + path, { method, headers: { "Content-Type": "application/json", ...(id && { "X-Journal": id }) }, body: data && JSON.stringify(data) })
    if (!r.ok) throw Object.assign(new Error(path), { status: r.status })
    return r.status === 204 ? null : r.json()
  }
  const join = async () => { id = (await call("POST", "/people")).id; localStorage.setItem("journal", id) }
  const store = {
    mode: "scripted",
    async load() {
      id = localStorage.getItem("journal")
      if (!id) await join()
      const read = () => call("GET", "/journal")
      // The database may have been cleared since the last visit.
      const all = await read().catch(async (e) => { if (e.status !== 401) throw e; await join(); return read() })
      store.mode = all.ai ? "ai" : "scripted"
      return all
    },
    write: (text, prompt) => call("POST", "/entries", { text, prompt, ...(store.mode === "scripted" && guess(text)) }),
    change: (id, part) => call("PATCH", `/entries/${id}`, part),
    emptyTrash: () => call("DELETE", "/trash"),
    prompts: async (text) => (store.mode === "ai" && !CRISIS.test(text) ? (await call("POST", "/prompts", { text })).prompts : promptsFor(text)),
    talk: (text, entries, turn) => (talking = call("POST", "/talk", { text, ...(store.mode === "scripted" && { reply: reply(text, entries, turn) }) })),
    // Wait for an answer on its way, or it would be saved after the chat is cleared.
    startOver: () => talking.catch(() => {}).then(() => call("DELETE", "/talk")),
  }
  return store
}

export const store = window.JOURNAL_API ? server(window.JOURNAL_API) : demo

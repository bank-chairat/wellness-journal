import { useEffect, useMemo, useRef, useState } from "react"
import { NAMES, color, score } from "./feelings"
import { Calendar } from "./calendar"
import { Bin, Icon, SkySwitch, Sprout, Star } from "./icons"
import { Flower, Meadow } from "./meadow"
import { Window } from "./window"
import { store } from "./store"

const long = (t) => new Date(t).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
const short = (t) => new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" })
const dayOf = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime() }
const ago = (t) => Math.round((dayOf(Date.now()) - dayOf(t)) / 864e5)
const HELP = <p className="help">It sounds like you're carrying something very heavy, and you don't have to do that alone. If you're in the US, you can call or text 988 at any time. Anywhere else, findahelpline.com lists people to talk to.</p>

const APPS = ["Write", "Entries", "Mood", "Talk", "Trash"]
const SPOT = { Write: [118, 78, 400], Entries: [90, 62, 640, 380], Mood: [170, 52, 600, 440], Talk: [430, 70, 400, 380], Trash: [330, 120, 380, 260], About: [280, 110, 380] }

const ABOUT = {
  demo: "This is a demo. The entries are made up, the replies are scripted, and nothing you write leaves this page.",
  scripted: "There is no AI key yet, so the replies are scripted. Your entries are kept in your own database.",
  ai: "Your entries are kept in your own database. A language model reads them, through Groq, to find the feeling and to talk with you.",
}

export function App({ start }) {
  const [entries, setEntries] = useState(start.entries)
  const [trash, setTrash] = useState(start.trash)
  const [notice, setNotice] = useState("")
  const [fresh, setFresh] = useState(null)
  const [talk, setTalk] = useState(start.talk)
  const [round, setRound] = useState(0)
  const [night, setNight] = useState(() => { const h = new Date().getHours(); return h < 6 || h >= 19 })
  const [menu, setMenu] = useState(false)
  const [now, setNow] = useState(Date.now())
  const root = useRef(null)
  const [desk, setDesk] = useState({ w: innerWidth, h: innerHeight, phone: innerWidth < 640 })
  const z = useRef(3)
  const [wins, setWins] = useState(() => innerWidth < 640 || !start.entries.length ? [make("Write", 2)] : [make(`note:${(start.entries.find((e) => e.id === "s15") ?? start.entries[0]).id}`, 1, [556, 58]), make("Write", 2)])
  useEffect(() => {
    const o = new ResizeObserver(([e]) => { const { width: w, height: h } = e.contentRect; setDesk({ w, h, phone: w < 640 }) })
    o.observe(root.current)
    const t = setInterval(() => setNow(Date.now()), 5000)
    return () => { o.disconnect(); clearInterval(t) }
  }, [])
  const sorted = useMemo(() => [...entries].sort((a, b) => b.at - a.at), [entries])
  // The screen changes at once. If saving fails, say so instead of pretending.
  const save = (work) => work.catch(() => { setNotice("That wasn't saved. Refresh to see what was."); setTimeout(() => setNotice(""), 6000) })
  const change = (id, part) => { setEntries((o) => o.map((e) => (e.id === id ? { ...e, ...part } : e))); save(store.change(id, part)) }
  const add = (e) => { setEntries((o) => [e, ...o]); setFresh(e.id) }

  const patch = (id, part) => setWins((o) => o.map((w) => (w.id === id ? { ...w, ...part } : w)))
  const close = (id) => setWins((o) => (id === "Write" ? o.map((w) => (w.id === id ? { ...w, min: true, shut: true } : w)) : o.filter((w) => w.id !== id)))
  const focus = (id) => patch(id, { z: ++z.current })
  const open = (id) => {
    const top = ++z.current
    setMenu(false)
    setWins((o) => {
      if (o.some((w) => w.id === id)) return o.map((w) => (w.id === id ? { ...w, min: false, shut: false, z: top } : w))
      const notes = o.filter((w) => w.kind === "note").length
      return [...o, make(id, top, id.startsWith("note:") ? [556 - (notes % 5) * 34, 58 + (notes % 5) * 30] : null)]
    })
  }
  const note = (id) => open(`note:${id}`)
  const remove = (id) => {
    const e = entries.find((x) => x.id === id)
    setEntries((o) => o.filter((x) => x.id !== id))
    setTrash((o) => [e, ...o])
    setWins((o) => o.filter((w) => w.id !== `note:${id}`))
    save(store.change(id, { trashed: true }))
  }
  const back = (e) => { setTrash((o) => o.filter((x) => x.id !== e.id)); setEntries((o) => [e, ...o]); setFresh(e.id); save(store.change(e.id, { trashed: false })) }
  const tidy = () => {
    const seen = wins.filter((w) => !w.min).sort((a, b) => a.z - b.z).map((w) => w.id)
    setWins((o) => o.map((w) => { const i = seen.indexOf(w.id); return i < 0 ? w : { ...w, x: 30 + i * 32, y: 44 + i * 32, big: false } }))
    setMenu(false)
  }

  const days = new Set(entries.map((e) => ago(e.at)))
  let streak = 0
  for (let d = days.has(0) ? 0 : 1; days.has(d); d++) streak++
  const up = wins.filter((w) => !w.min)
  const frontId = up.reduce((a, w) => (!a || w.z > a.z ? w : a), null)?.id

  const inside = (w) => {
    if (w.kind === "note") {
      const e = sorted.find((x) => x.id === w.id.slice(5))
      return e ? <Note e={e} shape={shapeOf(sorted, e)} change={change} remove={remove} /> : null
    }
    if (w.id === "Write") return <Write add={add} change={change} open={note} entries={sorted} />
    if (w.id === "Entries") return <Entries list={sorted} change={change} remove={remove} />
    if (w.id === "Mood") return <Mood list={sorted} open={note} />
    if (w.id === "Talk") return <Talk key={round} list={sorted} talk={talk} setTalk={setTalk} open={note} />
    if (w.id === "Trash") return <Trash list={trash} back={back} empty={() => { setTrash([]); save(store.emptyTrash()) }} />
    return <div className="about"><p>A journal that lives in a meadow. Write an entry, and it grows a flower in the color of how you felt. Click any flower to read that day again.</p>
      <div className="feelings still">{NAMES.map((n) => <span key={n}><u style={{ background: color(n) }} />{n}</span>)}</div>
      <p className="quiet">{ABOUT[store.mode]}</p></div>
  }

  return <div ref={root} className={night ? "app night" : "app"} onPointerDown={(e) => menu && !e.target.closest(".menu") && setMenu(false)}>
    <Meadow entries={sorted} fresh={fresh} onOpen={note} night={night} />
    <header>
      <div className="menu"><button aria-expanded={menu === "app"} onClick={() => setMenu(menu === "app" ? false : "app")}><Sprout /><span className="logo">Journal</span></button>
        {menu === "app" && <div className="drop"><button onClick={() => open("About")}>About this journal</button><button onClick={tidy}>Tidy up windows</button><button onClick={() => { setWins((o) => o.map((w) => ({ ...w, min: true }))); setMenu(false) }}>Show the meadow</button></div>}</div>
      <SkySwitch night={night} flip={() => setNight(!night)} />
      <div className="menu"><button aria-expanded={menu === "cal"} onClick={() => setMenu(menu === "cal" ? false : "cal")}>{!desk.phone && new Date(now).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) + "  "}{new Date(now).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</button>
        {menu === "cal" && <Calendar list={sorted} streak={streak} open={note} />}</div>
    </header>
    <nav aria-label="Apps">{APPS.map((n) => { const w = wins.find((x) => x.id === n && !x.shut); return <button key={n} onClick={() => open(n)}><Icon name={n} /><span>{n}</span><i className={w ? "on" : ""} /></button> })}</nav>
    {wins.map((w) => <Window key={w.id} win={{ ...w, title: w.kind === "note" ? short(sorted.find((e) => e.id === w.id.slice(5))?.at ?? 0) : w.id }} front={w.id === frontId} desk={desk} set={(p) => patch(w.id, p)} focus={() => w.id !== frontId && focus(w.id)} close={() => close(w.id)} extra={w.id === "Talk" && talk.length > 0 && <button className="word" onClick={() => { setTalk([]); setRound(round + 1); save(store.startOver()) }}>Start over</button>}>{inside(w)}</Window>)}
    <p className="notice" role="status">{notice}</p>
  </div>
}

function make(id, z, at) {
  const kind = id.startsWith("note:") ? "note" : id
  const [x, y, w, h] = SPOT[kind] ?? [0, 0, 300]
  return { id, kind, z, x: at?.[0] ?? x, y: at?.[1] ?? y, w, h, min: false }
}
const shapeOf = (list, e) => [...list].reverse().indexOf(e)

function Note({ e, shape, change, remove }) {
  return <article>
    <div className="row tools"><span className="quiet">{new Date(e.at).toLocaleDateString("en-US", { weekday: "long" })}, {new Date(e.at).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span><button className="star" aria-label="Move to trash" title="Move to trash" onClick={() => remove(e.id)}><Bin /></button><button className="star" aria-pressed={e.star} aria-label="Star" title={e.star ? "Remove star" : "Star"} onClick={() => change(e.id, { star: !e.star })}><Star on={e.star} /></button></div>
    <div className="words">{e.prompt && <p className="prompt">{e.prompt}</p>}<p className="body">{e.text}</p>{e.heavy && HELP}</div>
    {!e.heavy && <div className="ground"><Flower feeling={e.feeling} shape={shape} size={64} /><p>You felt <em>{e.feeling}</em>, about <em>{e.about}</em>.</p></div>}
  </article>
}

function Trash({ list, back, empty }) {
  return <div className="trash">{list.length ? <><div className="list">{list.map((e) => <p key={e.id}><u style={{ background: color(e.feeling) }} /><span>{e.text}</span><button className="quiet" onClick={() => back(e)}>Put back</button></p>)}</div>
    <button className="quiet wipe" onClick={empty}>Empty trash</button></> : <p className="quiet none">Nothing here.</p>}</div>
}

function Write({ add, change, open, entries }) {
  const [text, setText] = useState("")
  const [prompts, setPrompts] = useState(null)
  const [prompt, setPrompt] = useState("")
  const [state, setState] = useState("writing")
  const [done, setDone] = useState(null)
  const [asking, setAsking] = useState(false)
  const box = useRef(null)
  const live = done && entries.find((e) => e.id === done)
  const finish = async () => {
    setState("reading")
    try {
      const e = await store.write(text.trim(), prompt)
      add(e)
      setDone(e.id)
      setState("done")
    } catch { setState("failed") }
  }
  const suggest = async () => {
    if (prompts) return setPrompts(null)
    setAsking(true)
    try { setPrompts(await store.prompts(text)) } catch { setState("noprompt") }
    setAsking(false)
  }
  const again = () => { setText(""); setPrompt(""); setPrompts(null); setDone(null); setState("writing") }
  return <div className="write">
    <div className="head"><h1>{live ? "Saved" : "How was today?"}</h1></div>
    {live ? <>
      <p className="mine">{live.text}</p>
      {live.heavy ? HELP : <>
        <div className="read"><Flower feeling={live.feeling} shape={entries.length - 1} size={34} />
          <p>You sound <em>{live.feeling}</em>, and it seems to be about <em>{live.about}</em>. A new flower is growing in your meadow.</p></div>
        <p className="quiet">Not quite right? Pick the feeling that fits.</p>
        <div className="feelings">{NAMES.map((n) => <button key={n} aria-pressed={live.feeling === n} onClick={() => change(live.id, { feeling: n })}><u style={{ background: color(n) }} />{n}</button>)}</div>
      </>}
      <div className="row"><button className="quiet" onClick={() => open(live.id)}>Open the entry</button><button className="pill dark" onClick={again}>Write another</button></div>
    </> : <>
      {prompt && <div className="row asked"><p className="prompt">{prompt}</p><button className="quiet" disabled={state === "reading"} onClick={() => { setPrompt(""); box.current.focus() }}>Clear</button></div>}
      <textarea id="entry" ref={box} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write whatever is on your mind" aria-label="Today's entry" disabled={state === "reading"} />
      {prompts && <ul>{prompts.map((p) => <li key={p}><button onClick={() => { setPrompt(p); setPrompts(null); box.current.focus() }}>{p}</button></li>)}</ul>}
      {state === "failed" && <p className="quiet">That couldn't be saved. Your words are still here, so you can try again.</p>}
      {state === "noprompt" && <p className="quiet">No prompt came back. Try again in a moment.</p>}
      <div className="row">
        <button className="quiet" disabled={asking} onClick={suggest}>{asking ? "Thinking" : prompts ? "Never mind" : prompt ? "Another prompt" : "Give me a prompt"}</button>
        <button className="pill dark" disabled={!text.trim() || state === "reading"} onClick={finish}>{state === "reading" ? "Reading" : "Done"}</button>
      </div>
    </>}
  </div>
}

function Entries({ list, change, remove }) {
  const [openId, setOpenId] = useState(null)
  const [q, setQ] = useState("")
  const [star, setStar] = useState(false)
  const shown = list.filter((e) => (!star || e.star) && (e.text + e.feeling + e.about).toLowerCase().includes(q.toLowerCase()))
  const e = shown.find((x) => x.id === openId) ?? shown[0]
  return <div className="entries">
    <div className="side">
      <div className="find"><input id="find" value={q} onChange={(x) => setQ(x.target.value)} placeholder="Search" aria-label="Search entries" /><button aria-pressed={star} onClick={() => setStar(!star)}>Starred</button></div>
      <div className="list">{shown.map((x) => <button key={x.id} aria-current={x.id === e?.id} onClick={() => setOpenId(x.id)}>
        <u style={{ background: color(x.feeling) }} /><span>{x.text}</span>{x.star && <Star on size={11} />}<small><time>{short(x.at)}</time><b>{x.feeling}</b></small></button>)}
        {!shown.length && <p className="quiet">Nothing found.</p>}</div>
    </div>
    {e && <Note key={e.id} e={e} shape={shapeOf(list, e)} change={change} remove={remove} />}
  </div>
}

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length
function Mood({ list, open }) {
  const span = 35
  const [hover, setHover] = useState(null)
  const recent = list.filter((e) => ago(e.at) < span)
  const topics = Object.entries(recent.reduce((o, e) => ({ ...o, [e.about]: [...(o[e.about] ?? []), score(e.feeling)] }), {}))
    .map(([name, s]) => ({ name, n: s.length, avg: mean(s) }))
  const often = topics.filter((t) => t.n > 1 && t.name !== "the day").sort((a, b) => b.avg - a.avg)
  const best = often[0], worst = often[often.length - 1]
  const W = 640, H = 170
  const X = (e) => 12 + (1 - (ago(e.at) / (span - 1))) * (W - 24)
  const Y = (s) => H - 16 - ((s - 2) / 7.5) * (H - 34)
  // Each point of the line averages the entries within three days of it.
  const line = Array.from({ length: span }, (_, i) => {
    const near = recent.filter((e) => Math.abs(ago(e.at) - (span - 1 - i)) <= 3)
    return near.length ? [12 + (i / (span - 1)) * (W - 24), Y(mean(near.map((e) => score(e.feeling))))] : null
  }).filter(Boolean)
  const count = NAMES.map((n) => [n, recent.filter((e) => e.feeling === n).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1])
  return <div className="mood">
    <h1>{best && worst && best !== worst ? <>You feel best when it's about {best.name}, and lowest when it's about {worst.name}.</> : "Write a few more entries to see what lifts you up."}</h1>
    {recent.length > 0 && <>
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="How you felt over the last five weeks">
        {line.length > 1 && <path d={"M" + line.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")} />}
        {recent.map((e) => <circle key={e.id} cx={X(e)} cy={Y(score(e.feeling))} r={hover === e ? 7 : 5} fill={color(e.feeling)} onPointerEnter={() => setHover(e)} onPointerLeave={() => setHover(null)} onClick={() => open(e.id)} />)}
      </svg>
      <div className="ends"><span>5 weeks ago</span><span className="say">{hover ? `${short(hover.at)}, ${hover.feeling}, about ${hover.about}` : "Each dot is an entry. Higher is better."}</span><span>Today</span></div>
    </div>
    <div className="two">
      <div><h2>What you write about</h2>{topics.sort((a, b) => b.n - a.n).slice(0, 5).map((t) => <p key={t.name} className="bar"><span>{t.name}</span><b style={{ width: `${(t.n / Math.max(...topics.map((x) => x.n))) * 100}%` }} /><small>{t.n}</small></p>)}</div>
      <div><h2>How you felt</h2><div className="feelings still">{count.map(([n, k]) => <span key={n}><u style={{ background: color(n) }} />{n} {k}</span>)}</div></div>
    </div>
    </>}
  </div>
}

function Talk({ list, talk, setTalk, open }) {
  const [text, setText] = useState("")
  const [busy, setBusy] = useState(false)
  const end = useRef(null)
  useEffect(() => { end.current.scrollTop = end.current.scrollHeight }, [talk, busy])
  const gone = useRef(false)
  useEffect(() => { gone.current = false; return () => { gone.current = true } }, [])
  const send = async (t) => {
    if (!t.trim() || busy) return
    setTalk((o) => [...o, { me: true, text: t.trim() }])
    setText("")
    setBusy(true)
    const answer = await store.talk(t.trim(), list, talk.filter((m) => !m.me).length).catch(() => ({ text: "I couldn't answer just now. Please try again." }))
    // Nothing to answer if the chat was started over in the meantime.
    setTalk((o) => (o.length ? [...o, answer] : o))
    if (!gone.current) setBusy(false)
  }
  return <div className="talk">
    <div className="msgs" ref={end}>
      <p className="hi">Talk it through. I remember what you've written, so I can point back to it.</p>
      {!talk.length && <div className="starts">{["I'm nervous about my exam", "I miss home today", "Training went well"].map((t) => <button key={t} className="pill" onClick={() => send(t)}>{t}</button>)}</div>}
      {talk.map((m, i) => m.help ? <div key={i} className="it">{HELP}</div> : <div key={i} className={m.me ? "me" : "it"}>{m.text}{m.quote && <button onClick={() => open(m.id)}>{m.quote}</button>}</div>)}
      {busy && <div className="it dots"><i /><i /><i /></div>}
    </div>
    <form onSubmit={(e) => { e.preventDefault(); send(text) }}><input id="say" value={text} onChange={(e) => setText(e.target.value)} placeholder="Say something" aria-label="Your message" autoComplete="off" /><button className="pill dark" disabled={!text.trim() || busy}>Send</button></form>
  </div>
}

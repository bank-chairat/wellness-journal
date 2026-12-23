import { useState } from "react"
import { color } from "./feelings"

const key = (t) => new Date(t).toDateString()
/** A month of days, each one in the color of its latest entry. */
export function Calendar({ list, streak, open }) {
  const today = new Date()
  const [back, setBack] = useState(0)
  const first = new Date(today.getFullYear(), today.getMonth() - back, 1)
  const total = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const by = {}
  for (const e of list) by[key(e.at)] ??= e
  const more = list.some((e) => e.at < first.getTime())
  return <div className="drop cal">
    <div className="month"><span>{first.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</span>
      <button disabled={!more} onClick={() => setBack(back + 1)} aria-label="Previous month">‹</button><button disabled={!back} onClick={() => setBack(back - 1)} aria-label="Next month">›</button></div>
    <div className="grid">{["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <small key={i}>{d}</small>)}
      {Array.from({ length: total }, (_, i) => {
        const d = new Date(first.getFullYear(), first.getMonth(), i + 1), e = by[d.toDateString()]
        return <button key={`${back}-${i}`} disabled={!e} className={d.toDateString() === today.toDateString() ? "today" : ""} style={{ gridColumnStart: i ? undefined : first.getDay() + 1 }} onClick={() => open(e.id)} title={e?.feeling} aria-label={`${d.toLocaleDateString("en-US", { month: "long", day: "numeric" })}${e ? `, ${e.feeling}` : ""}`}>{i + 1}<u style={e ? { background: color(e.feeling) } : { visibility: "hidden" }} /></button>
      })}</div>
    <p>{streak} {streak === 1 ? "day" : "days"} in a row</p>
  </div>
}

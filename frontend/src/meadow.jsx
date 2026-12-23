import { color } from "./feelings"

// p petal, d darker petal, c middle, s stem, l leaf
const SHAPES = [
  ["..ppp..", ".ppppp.", "ppcccpp", "ppcccpp", ".pdddp.", "..ddd..", "...s...", "...s.l.", "...sll.", ".l.s...", ".lls...", "...s...", "...s..."],
  ["p..p..p", "pp.p.pp", "ppppppp", "ppppppp", ".pdddp.", "..ddd..", "...s...", "l..s..l", "ll.s.ll", ".lls.l.", "...s...", "...s...", "...s..."],
  [".pp.pp.", "ppppppp", "pppcppp", ".pcccp.", "pppcppp", "ddppddd", ".dd.dd.", "...s...", ".l.s...", ".lls.l.", "...sll.", "...s...", "...s..."],
]
const dark = (h) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * 0.78).toString(16).padStart(2, "0")).join("")

export function Flower({ feeling, shape = 0, size = 28 }) {
  const c = color(feeling)
  const paint = { p: c, d: dark(c), c: feeling === "happy" ? "#fff6d0" : "#ffd84a", s: "#2f6b2b", l: "#3f8a37" }
  return <svg width={size} height={(size / 7) * 13} viewBox="0 0 7 13" shapeRendering="crispEdges" aria-hidden="true">
    {SHAPES[shape % 3].flatMap((row, y) => [...row].map((k, x) => k !== "." && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={paint[k]} />))}
  </svg>
}

/** Where an entry's flower stands. The same entry always gets the same spot. */
const spot = (n) => ({ x: 3 + ((n * 0.618034 + 0.37) % 1) * 93, d: ((n * 0.754878) % 1) })

export function Meadow({ entries, fresh, onOpen, night }) {
  const byAge = [...entries].sort((a, b) => a.at - b.at)
  return <div className={night ? "meadow night" : "meadow"}>
    <div className="sky" /><div className="grass" />
    <div className="garden">
      {byAge.map((e, i) => {
        const { x, d } = spot(i + 1)
        const size = Math.round(20 + d * 22)
        return <button key={e.id} className={e.id === fresh ? "flower new" : "flower"} style={{ left: `${x}%`, bottom: `${2 + (1 - d) * 27}%`, zIndex: Math.round(d * 100), marginLeft: -size / 2 }} onClick={() => onOpen(e.id)}
          aria-label={`${new Date(e.at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}, ${e.feeling}`}>
          <Flower feeling={e.feeling} shape={i} size={size} />
          <span className={x > 85 ? "tip left" : "tip"}>{new Date(e.at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}, {e.feeling}</span>
        </button>
      })}
    </div>
    <div className="dusk" />
  </div>
}

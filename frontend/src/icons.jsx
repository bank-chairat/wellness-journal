// Pixel icons drawn on the same kind of grid as the flowers.
const ink = "#2a2f2c"
const ART = {
  Write: [{ k: ink, w: "#fffdf6", g: "#c9cdc6", y: "#f7cf46", o: "#e58a3c" }, ["..kkkkkkkk....", "..kwwwwwwk..kk", "..kwggggwk.kyk", "..kwwwwwwkkyyk", "..kwgggwwkyyk.", "..kwwwwwkyyk..", "..kwggwkyyk...", "..kwwwwkok....", "..kwggwkkwk...", "..kwwwwwwwk...", "..kkkkkkkkk..."]],
  Entries: [{ k: ink, b: "#8cc4ec", d: "#6aa8d8", w: "#fffdf6" }, [".kkkkk........", "kdddddk.......", "kdddddkkkkkkk.", "kdwwwwwwwwwdk.", "kbbbbbbbbbbbk.", "kbbbbbbbbbbbk.", "kbbbbbbbbbbbk.", "kbbbbbbbbbbbk.", "kbbbbbbbbbbbk.", "kdddddddddddk.", ".kkkkkkkkkkk.."]],
  Mood: [{ k: ink, y: "#f7cf46", o: "#eeb02f" }, ["....kkkkkk....", "..kkyyyyyykk..", ".kyyyyyyyyyyk.", ".kyykyyyykyyk.", "kyyykyyyykyyyk", "kyyyyyyyyyyyyk", "kyyyyyyyyyyyyk", ".kykyyyyyykyk.", ".kyykkkkkkyok.", "..kkyyyyookk..", "....kkkkkk...."]],
  Talk: [{ k: ink, w: "#fffdf6", p: "#f48fb8" }, ["..kkkkkkkkkk..", ".kwwwwwwwwwwk.", "kwwwwwwwwwwwwk", "kwwwwwwwwwwwwk", "kwwppwppwppwwk", "kwwppwppwppwwk", "kwwwwwwwwwwwwk", ".kwwwwwwwwwwk.", "..kkkwwkkkkk..", "....kwk.......", "....kk........"]],
  Trash: [{ k: ink, g: "#dfe4de", d: "#b4bcb3" }, [".....kkkk.....", "..kkkkkkkkkk..", "..kggggggddk..", "..kkkkkkkkkk..", "...kgkgkgdk...", "...kgkgkgdk...", "...kgkgkgdk...", "...kgkgkgdk...", "...kgkgkgdk...", "...kggggddk...", "...kkkkkkkk..."]],
}
export function Icon({ name }) {
  const [paint, rows] = ART[name]
  return <svg width="42" height="33" viewBox="0 0 14 11" shapeRendering="crispEdges" aria-hidden="true">
    {rows.flatMap((r, y) => [...r].map((c, x) => c !== "." && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={paint[c]} />))}
  </svg>
}

const SUN = ["....y....", ".y.....y.", "...yyy...", "..yyyyy..", "y.yyyyy.y", "..yyyyy..", "...yyy...", ".y.....y.", "....y...."]
const MOON = ["...mmm...", ".mmm.....", ".mm......", "mmm......", "mmm......", "mmmm....m", ".mmmm.mmm", ".mmmmmmm.", "...mmm..."]
export function SkySwitch({ night, flip }) {
  return <button className={night ? "switch on" : "switch"} role="switch" aria-checked={night} aria-label="Night" title={night ? "Switch to day" : "Switch to night"} onClick={flip}>
    <span><svg width="13.5" height="13.5" viewBox="0 0 9 9" shapeRendering="crispEdges" aria-hidden="true">{(night ? MOON : SUN).flatMap((r, y) => [...r].map((c, x) => c !== "." && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={night ? "#3d4b86" : "#e9a420"} />))}</svg></span>
  </button>
}

const STAR = [".....#.....", "....#o#....", "....#o#....", "#####o#####", "#ooooooooo#", ".#ooooooo#.", "..#ooooo#..", "..#ooooo#..", ".#ooo#ooo#.", ".#o##.##o#.", ".##.....##."]
export function Star({ on, size = 22 }) {
  return <svg width={size} height={size} viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true">
    {STAR.flatMap((r, y) => [...r].map((c, x) => c !== "." && (on || c === "#") && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={on ? (c === "#" ? "#dc9a1c" : "#f7cf46") : "#7d857f"} />))}
  </svg>
}

const SPROUT = ["lll....lll", "llll..llll", ".lllddlll.", "..llddll..", "....dd....", "....dd....", "....dd....", "..bbbbbb..", ".bbbbbbbb."]
export function Sprout() {
  const paint = { l: "#4f9a45", d: "#2f6b2b", b: "#8a5a3a" }
  return <svg width="20" height="18" viewBox="0 0 10 9" shapeRendering="crispEdges" aria-hidden="true">
    {SPROUT.flatMap((r, y) => [...r].map((c, x) => c !== "." && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={paint[c]} />))}
  </svg>
}

const BIN = ["...#####...", "...#...#...", "###########", ".#.......#.", ".#.#.#.#.#.", ".#.#.#.#.#.", ".#.#.#.#.#.", ".#.#.#.#.#.", ".#.......#.", ".#########."]
export function Bin() {
  return <svg width="22" height="20" viewBox="0 0 11 10" shapeRendering="crispEdges" aria-hidden="true">
    {BIN.flatMap((r, y) => [...r].map((c, x) => c === "#" && <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="#7d857f" />))}
  </svg>
}

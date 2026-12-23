import { useRef } from "react"

const clamp = (v, a, b) => Math.max(a, Math.min(v, Math.max(a, b)))
export const BAR = 30

export function Window({ win, front, desk, set, focus, close, extra, children }) {
  const at = useRef(null)
  const el = useRef(null)
  const w = Math.min(win.w, desk.w - 12)
  // A window can hang off the edge, but its title bar always stays in reach.
  const x = clamp(win.x, 80 - w, desk.w - 80), y = clamp(win.y, BAR + 4, desk.h - 40)
  const box = desk.phone ? {} : win.big ? { left: 6, top: BAR + 6, width: desk.w - 12, height: desk.h - BAR - 12 } : { left: x, top: y, width: w, height: win.h ?? "auto", maxHeight: win.h ? "none" : desk.h - Math.max(BAR + 4, Math.min(y, desk.h - 200)) - 8 }
  const drag = (kind) => ({
    onPointerDown: (e) => {
      if (desk.phone || e.button || e.target.closest("button")) return
      const r = el.current
      at.current = { x: e.clientX - x, y: e.clientY - y, w: r.offsetWidth - e.clientX, h: r.offsetHeight - e.clientY }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      const a = at.current
      if (!a || win.big) return
      set(kind === "move" ? { x: e.clientX - a.x, y: e.clientY - a.y } : { w: clamp(e.clientX + a.w, 250, desk.w), h: clamp(e.clientY + a.h, 160, desk.h) })
    },
    onPointerUp: () => { at.current = null },
    onPointerCancel: () => { at.current = null },
  })
  return <section ref={el} className={`win ${win.kind}${front ? " front" : ""}`} style={{ ...box, zIndex: 200 + win.z, display: win.min ? "none" : undefined }} onPointerDownCapture={focus} aria-label={win.title}>
    <div className="tbar" {...drag("move")} onDoubleClick={(e) => !e.target.closest("button") && set({ big: !win.big })}>
      <span>{win.title}</span>
      {extra}
      <button onClick={() => set({ min: true })} aria-label={`Hide ${win.title}`}>–</button>
      <button onClick={close} aria-label={`Close ${win.title}`}>×</button>
    </div>
    <div className="in">{children}</div>
    {!win.big && !desk.phone && <div className="grab" {...drag("size")} />}
  </section>
}

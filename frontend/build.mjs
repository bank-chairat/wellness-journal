import { build } from "esbuild"
import fs from "node:fs"

// Everything goes into one file: the server sends it, and it also opens on its own as the demo.
const OUT = "../demo/index.html"
const r = await build({ entryPoints: ["src/main.jsx"], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", target: "es2020", loader: { ".png": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' } })
const b = (f, t) => `data:${t};base64,${fs.readFileSync(f).toString("base64")}`
const font = (w) => `@font-face{font-family:Inter;font-weight:${w};src:url(${b(`node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`, "font/woff2")}) format("woff2")}`
const logo = `@font-face{font-family:"Jersey 10";src:url(${b("node_modules/@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2", "font/woff2")}) format("woff2")}`
const css = font(300) + font(400) + logo + fs.readFileSync("src/app.css", "utf8").replace("SKY", b("img/sky.jpg", "image/jpeg")).replace("GRASS", b("img/meadow.webp", "image/webp"))
fs.writeFileSync(OUT, `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Wellness journal</title><meta name="claude:search" content="A journal demo that works like a small desktop in a pixel-art meadow: draggable windows, app icons, a menu bar and a trash. Write an entry and it guesses the feeling and what it is about; every entry grows a flower. Search entries, see a mood chart made from them, and talk with a guide that points back to what was written. Sample entries, translucent white windows over sky and grass."><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="app"></div><!--server--><script>${r.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`)
console.log((fs.statSync(OUT).size / 1e6).toFixed(2), "MB")

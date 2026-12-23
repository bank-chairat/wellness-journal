import { createRoot } from "react-dom/client"
import { App } from "./app"
import { store } from "./store"

const root = createRoot(document.getElementById("app"))
store.load().then((start) => root.render(<App start={start} />)).catch(() => root.render(<p className="down">The journal can't be reached. Check that the server is running, then refresh.</p>))

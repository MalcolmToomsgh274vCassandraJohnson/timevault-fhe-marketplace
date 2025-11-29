import { Buffer } from "buffer";
import process from "process";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

if (typeof globalThis.Buffer === "undefined") {
  globalThis.Buffer = Buffer;
}

if (typeof globalThis.process === "undefined") {
  globalThis.process = process;
}

createRoot(document.getElementById("root")!).render(<App />);

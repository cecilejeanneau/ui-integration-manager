// ─── Demo WebSocket Server ─────────────────────────────────────────
import { createServer } from "http";
import { WebSocketServer } from "ws";
import { readFileSync } from "fs";
import { resolve } from "path";
import { fileURLToPath } from "url";
import { state } from "./state.js";
import { send, setWss } from "./helpers.js";
import { handlers } from "./handlers.js";
import { startRandomEvents } from "./random-events.js";
import type { WsMessage } from "./types.js";

const PORT = parseInt(process.env.PORT ?? "3000", 10);
const __dirname = fileURLToPath(new URL(".", import.meta.url));

// Create HTTP server for static files + WebSocket
const server = createServer((req, res) => {
  // Handle favicon
  if (req.url === "/favicon.ico") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Serve demo UI HTML
  if (req.url === "/" || req.url === "/demo-task.html") {
    try {
      const content = readFileSync(resolve(__dirname, "demo-task.html"), "utf8");
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve demo-task.html:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // Serve demo UI CSS
  if (req.url === "/new-design.css") {
    try {
      const content = readFileSync(resolve(__dirname, "new-design.css"), "utf8");
      res.writeHead(200, { "Content-Type": "text/css; charset=utf-8" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve new-design.css:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // Serve demo UI JS
  if (req.url === "/demo-task-ui.js") {
    try {
      const content = readFileSync(resolve(__dirname, "demo-task-ui.js"), "utf8");
      res.writeHead(200, { "Content-Type": "application/javascript; charset=utf-8" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve demo-task-ui.js:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // Serve shared logo/icon SVG
  if (req.url?.startsWith("/logo.svg")) {
    try {
      const content = readFileSync(resolve(__dirname, "logo.svg"), "utf8");
      res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve logo.svg:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // Serve shared logo/icon PNG
  if (req.url?.startsWith("/logo.png")) {
    try {
      const content = readFileSync(resolve(__dirname, "logo.png"));
      res.writeHead(200, { "Content-Type": "image/png" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve logo.png:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // Serve the updated demo logo PNG
  if (req.url?.startsWith("/logo2.png")) {
    try {
      const content = readFileSync(resolve(__dirname, "logo2.png"));
      res.writeHead(200, { "Content-Type": "image/png" });
      res.end(content);
      return;
    } catch (err) {
      console.error("  [!] Failed to serve logo2.png:", err);
      res.writeHead(500);
      res.end("Internal Server Error");
      return;
    }
  }

  // 404 for unknown paths
  res.writeHead(404);
  res.end("Not Found");
});

const wss = new WebSocketServer({ server });
setWss(wss);

server.listen(PORT, () => {
  console.log(`\n  Demo Server listening on http://localhost:${PORT}`);
  console.log(`  WebSocket: ws://localhost:${PORT}`);
  console.log("  Waiting for connections...\n");
});

wss.on("connection", (ws, req) => {
  const addr = req.socket.remoteAddress;
  console.log(`  [+] Client connected from ${addr}`);

  // Send initial status on connect
  send(ws, {
    type: "notification",
    name: "status",
    data: { status: { ...state.status } },
  });

  ws.on("message", (raw) => {
    let msg: WsMessage;
    try {
      msg = JSON.parse(raw.toString()) as WsMessage;
    } catch {
      console.error("  [!] Invalid JSON received:", raw.toString().slice(0, 200));
      return;
    }

    console.log("  [←]", JSON.stringify(msg));

    if (msg.type !== "control") {
      console.warn(`  [!] Ignoring non-control message type: "${msg.type}"`);
      return;
    }

    const handler = handlers[msg.name];
    if (!handler) {
      console.warn(`  [!] Unknown control: "${msg.name}"`);
      send(ws, {
        type: "response",
        name: msg.name,
        data: { status: "Failed" },
      });
      return;
    }

    handler(ws, msg.data ?? {});
  });

  ws.on("close", () => {
    console.log(`  [-] Client disconnected (${addr})`);
  });

  ws.on("error", (err) => {
    console.error(`  [!] WebSocket error:`, err.message);
  });
});

startRandomEvents();

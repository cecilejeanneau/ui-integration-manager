// ─── Helpers ─────────────────────────────────────────────────────────
import type { WebSocket as WsType } from "ws";
import { WebSocketServer } from "ws";
import { state } from "./state.js";
import type { WsMessage } from "./types.js";

let _wss: WebSocketServer | null = null;

export function setWss(wss: WebSocketServer): void {
  _wss = wss;
}

export function now(): string {
  return new Date().toISOString();
}

export function send(ws: WsType, msg: WsMessage): void {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify(msg));
  }
}

export function broadcast(msg: WsMessage): void {
  if (!_wss) return;
  for (const client of _wss.clients) {
    send(client, msg);
  }
}

export function sendStatusNotification(): void {
  broadcast({
    type: "notification",
    name: "status",
    data: { status: { ...state.status } },
  });
}

export function sendNotificationList(): void {
  broadcast({
    type: "notification",
    name: "notificationList",
    data: {
      notificationActive: state.notifications.length > 0,
      notifications: [...state.notifications],
    },
  });
}

// ─── Demo Server State ──────────────────────────────────────────────
import type { AppState } from "./types.js";

export const state: AppState = {
  status: {
    enabled: true,
    notificationActive: false,
  },
  notifications: [],
  tasks: [],
  nextTaskId: 1,
  tasksInProgress: new Map(),
};

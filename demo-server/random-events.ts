// ─── Random Event Simulation ─────────────────────────────────────────
import { state } from "./state.js";
import { now, broadcast, sendNotificationList, sendStatusNotification } from "./helpers.js";

export function startRandomEvents(): void {
  // Occasional reminder/notification simulation
  setInterval(() => {
    if (Math.random() < 0.05 && state.status.enabled) {
      const note = {
        code: 200 + Math.floor(Math.random() * 50),
        message: "Simulated reminder",
        description: "Demo reminder for testing purposes",
        timestamp: now(),
      };
      state.notifications.push(note);
      state.status.notificationActive = true;
      sendNotificationList();
      sendStatusNotification();
    }
  }, 15000);

  // Occasional review/verification request (keeps workflow moving)
  setInterval(() => {
    if (Math.random() < 0.08 && state.status.enabled) {
      const isReview = Math.random() > 0.5;
      broadcast({
        type: "notification",
        name: isReview ? "reviewRequest" : "verificationRequest",
        data: { requested: true },
      });
    }
  }, 30000);
}

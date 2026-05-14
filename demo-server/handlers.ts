// ─── Control Handlers ────────────────────────────────────────────────
import type { WebSocket as WsType } from "ws";
import { state } from "./state.js";
import { send, broadcast, sendNotificationList, sendStatusNotification } from "./helpers.js";

type Handler = (ws: WsType, data: Record<string, unknown>) => void;

export const handlers: Record<string, Handler> = {

  // ── Task controls ────────────────────────────────────────────────
  createTask(ws, data) {
    const taskId = (data.taskId as number) ?? state.nextTaskId++;
    const task = {
      title: (data.title as string) ?? "Untitled",
      assignee: (data.assignee as string) ?? undefined,
      taskId,
      status: "Pending" as const,
      completed: false,
    };

    state.tasks.push(task);
    state.tasksInProgress.set(taskId, task);
    send(ws, { type: "response", name: "createTask", data: { status: "Completed", taskId } });
  },

  moveToTodo(ws, data) {
    const taskId = data.taskId as number;
    const task = state.tasksInProgress.get(taskId);

    if (!task) {
      send(ws, { type: "response", name: "moveToTodo", data: { status: "Failed", taskId } });
      return;
    }

    task.status = "ToDo" as const;
    send(ws, { type: "response", name: "moveToTodo", data: { status: "Completed", taskId } });
    broadcast({ type: "notification", name: "taskStatusChanged", data: { taskId, taskStatus: { ...task } } });
  },

  startTask(ws, data) {
    const taskId = data.taskId as number;
    const task = state.tasksInProgress.get(taskId);

    if (!task) {
      send(ws, { type: "response", name: "startTask", data: { status: "Failed", taskId } });
      return;
    }

    // Mark as InProgress only; completion is explicit via `completeTask`.
    task.status = "InProgress";
    send(ws, { type: "response", name: "startTask", data: { status: "Completed", taskId } });
    // notify listeners of status change
    broadcast({ type: "notification", name: "taskStatusChanged", data: { taskId, taskStatus: { ...task } } });
  },

  markInReview(ws, data) {
    const taskId = data.taskId as number;
    const task = state.tasksInProgress.get(taskId);

    if (!task) {
      send(ws, { type: "response", name: "markInReview", data: { status: "Failed", taskId } });
      return;
    }

    task.status = "InReview" as const;
    send(ws, { type: "response", name: "markInReview", data: { status: "Completed", taskId } });
    broadcast({ type: "notification", name: "taskStatusChanged", data: { taskId, taskStatus: { ...task } } });
    broadcast({ type: "notification", name: "reviewRequest", data: { requested: true, taskId } });
  },

  completeTask(ws, data) {
    const taskId = data.taskId as number;
    const task = state.tasksInProgress.get(taskId);

    if (!task) {
      send(ws, { type: "response", name: "completeTask", data: { status: "Failed", taskId } });
      return;
    }

    task.status = "Done" as const;
    task.completed = true;
    task.result = "Success";
    send(ws, { type: "response", name: "completeTask", data: { status: "Completed", taskId } });
    broadcast({ type: "notification", name: "taskCompleted", data: { taskId, taskStatus: { ...task } } });
    // remove from in-progress map
    state.tasksInProgress.delete(taskId);
  },

  // ── Review commands ───────────────────────────────────────────────
  requestReview(ws, _data) {
    send(ws, { type: "response", name: "requestReview", data: { status: "Completed" } });
    broadcast({
      type: "notification",
      name: "reviewRequest",
      data: { requested: true },
    });
  },

  clearNotifications(ws, _data) {
    state.notifications = [];
    state.status.notificationActive = false;
    sendNotificationList();
    sendStatusNotification();
    send(ws, { type: "response", name: "clearNotifications", data: { status: "Completed" } });
  },

  requestVerification(ws, _data) {
    send(ws, { type: "response", name: "requestVerification", data: { status: "Completed" } });
    broadcast({
      type: "notification",
      name: "verificationRequest",
      data: { requested: true },
    });
  },

  // ── Query commands (immediate response) ────────────────────────────
  getOverview(ws, _data) {
    send(ws, {
      type: "response",
      name: "getOverview",
      data: { status: { ...state.status } },
    });
  },

  getNotifications(ws, _data) {
    send(ws, {
      type: "response",
      name: "getNotifications",
      data: {
        notificationActive: state.notifications.length > 0,
        notifications: [...state.notifications],
      },
    });
  },

  listTasks(ws, _data) {
    send(ws, {
      type: "response",
      name: "listTasks",
      data: {
        taskList: state.tasks.map((t) => ({
          title: t.title,
          assignee: t.assignee,
          taskId: t.taskId,
          status: t.status,
          completed: t.completed,
          result: t.result,
        })),
      },
    });
  },
};

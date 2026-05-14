// ─── Demo Server Types ──────────────────────────────────────────────
export type ActionStatus = "NotStarted" | "Running" | "Completed" | "Failed";

export type TaskStatusValue = "Pending" | "ToDo" | "InProgress" | "InReview" | "Blocked" | "Done" | "Cancelled";

export interface Status {
  enabled: boolean;
  notificationActive: boolean;
}

export interface Notification {
  code: number;
  timestamp: string;
  message: string;
  description: string;
}

export interface Task {
  title: string;
  assignee?: string;
  taskId: number;
  status: TaskStatusValue;
  completed: boolean;
  result?: string;
}

export interface AppState {
  status: Status;
  notifications: Notification[];
  tasks: Task[];
  nextTaskId: number;
  tasksInProgress: Map<number, Task>;
}

export interface WsMessage {
  type: "control" | "response" | "notification";
  name: string;
  data: Record<string, unknown>;
}

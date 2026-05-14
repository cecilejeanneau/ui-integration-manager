import { handlers } from "./handlers.js";
import { now } from "./helpers.js";
import { state } from "./state.js";
import type { WsMessage } from "./types.js";

const sentMessages: WsMessage[] = [];

const ws = {
  readyState: 1,
  send(payload: string) {
    sentMessages.push(JSON.parse(payload) as WsMessage);
  },
} as const;

let passed = 0;
let failed = 0;

function assert(condition: boolean, label: string) {
  if (condition) {
    passed += 1;
    console.log(`  ✓ ${label}`);
  } else {
    failed += 1;
    console.error(`  ✗ ${label}`);
  }
}

function resetState() {
  state.status.enabled = true;
  state.status.notificationActive = false;
  state.notifications = [];
  state.tasks = [];
  state.nextTaskId = 1;
  state.tasksInProgress.clear();
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function takeMessages(name: string) {
  return sentMessages.filter((msg) => msg.name === name);
}

async function main() {
  console.log("Demo WebSocket Server smoke test");

  resetState();
  sentMessages.length = 0;
  handlers.getOverview(ws, {});
  const overview = takeMessages("getOverview").at(-1);
  assert(overview?.type === "response", "getOverview responds");
  assert(typeof (overview?.data as Record<string, unknown>)?.status === "object", "getOverview returns status");

  sentMessages.length = 0;
  handlers.createTask(ws, { title: "Write spec", assignee: "alice", taskId: 1 });
  const createMessages = takeMessages("createTask");
  assert(createMessages.some((msg) => msg.data.status === "Completed"), "createTask completes");
  assert(state.tasks.length === 1, "task added to list");
  assert(state.tasks[0]?.status === "Pending", "new task is Pending (backlog)");

  sentMessages.length = 0;
  handlers.moveToTodo(ws, { taskId: 1 });
  assert(state.tasks[0]?.status === "ToDo", "task moves to ToDo");

  sentMessages.length = 0;
  handlers.startTask(ws, { taskId: 1 });
  const processMessages = takeMessages("startTask");
  assert(processMessages.some((msg) => msg.data.status === "Completed"), "startTask completes");
  assert(state.tasks[0]?.status === "InProgress", "startTask marks InProgress");

  sentMessages.length = 0;
  handlers.markInReview(ws, { taskId: 1 });
  assert(state.tasks[0]?.status === "InReview", "task marked InReview");

  sentMessages.length = 0;
  handlers.completeTask(ws, { taskId: 1 });
  assert(state.tasks[0]?.status === "Done", "task reaches Done");
  assert(state.tasks[0]?.completed === true, "task marked completed");

  sentMessages.length = 0;
  handlers.listTasks(ws, {});
  const documentList = takeMessages("listTasks").at(-1);
  const partList = (documentList?.data as Record<string, unknown>)?.taskList as unknown[] | undefined;
  assert(Array.isArray(partList) && partList.length === 1, "listTasks returns created task");

  sentMessages.length = 0;
  handlers.requestReview(ws, {});
  assert(takeMessages("requestReview").some((msg) => msg.data.status === "Completed"), "requestReview completes");

  sentMessages.length = 0;
  handlers.requestVerification(ws, {});
  assert(takeMessages("requestVerification").some((msg) => msg.data.status === "Completed"), "requestVerification completes");

  sentMessages.length = 0;
  handlers.clearNotifications(ws, {});
  assert(takeMessages("clearNotifications").some((msg) => msg.data.status === "Completed"), "clearNotifications completes");

  const ts = now();
  assert(typeof ts === "string" && ts.includes("T"), "now() returns ISO time");

  

  console.log(`Results: ${passed} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

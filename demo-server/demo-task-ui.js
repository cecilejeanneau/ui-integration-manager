const log = document.getElementById('log');
const dot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const btnConnect = document.getElementById('btnConnect');
const btnDisconnect = document.getElementById('btnDisconnect');
const btnSend = document.getElementById('btnSend');
const btnSequence = document.getElementById('btnSequence');
const btnClearLog = document.getElementById('btnClearLog');
const wsUrl = document.getElementById('wsUrl');
const cmdData = document.getElementById('cmdData');
const workspace = document.getElementById('workspace');
const splitterVertical = document.getElementById('splitterVertical');
const splitterHorizontal = document.getElementById('splitterHorizontal');
const connectionState = document.getElementById('connectionState');
const connectionDetail = document.getElementById('connectionDetail');
const btnResyncSystem = document.getElementById('btnResyncSystem');
const systemEnabledPill = document.getElementById('systemEnabledPill');
const systemNotificationsPill = document.getElementById('systemNotificationsPill');
const systemStatusText = document.getElementById('systemStatusText');
const notificationCount = document.getElementById('notificationCount');
const notificationSummary = document.getElementById('notificationSummary');
const taskCount = document.getElementById('taskCount');
const taskSummary = document.getElementById('taskSummary');
const lastTaskEventName = document.getElementById('lastTaskEventName');
const lastTaskEventDetail = document.getElementById('lastTaskEventDetail');
const notificationFeed = document.getElementById('notificationFeed');

let ws = null;
let currentUrl = wsUrl.value.trim() || 'ws://localhost:3000';
let lastSentControl = null;
let selectedControl = 'createTask';

const uiState = {
  system: {
    enabled: false,
    notificationActive: false,
  },
  notifications: [],
  tasks: [],
  lastTaskEvent: null,
  lastResponse: null,
  feed: [],
};

const layout = {
  minLeft: 320,
  maxLeft: 720,
  minTop: 280,
};

// Setup control button handlers
const ctlButtons = document.querySelectorAll('.ctl-btn');
function selectControl(name) {
  selectedControl = name;
  
  // Update visual state
  ctlButtons.forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.control === name) {
      btn.classList.add('active');
    }
  });
  
  // Pre-fill data field
  if (name === 'createTask') {
    cmdData.value = JSON.stringify({ title: "Write spec", assignee: "alice", taskId: 1 }, null, 2);
  } else if (name === 'startTask') {
    cmdData.value = JSON.stringify({ taskId: 1 }, null, 2);
  } else if (name === 'moveToTodo') {
    cmdData.value = JSON.stringify({ taskId: 1 }, null, 2);
  } else if (name === 'markInReview') {
    cmdData.value = JSON.stringify({ taskId: 1 }, null, 2);
  } else if (name === 'completeTask') {
    cmdData.value = JSON.stringify({ taskId: 1 }, null, 2);
  } else {
    cmdData.value = '{}';
  }
}

ctlButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    selectControl(btn.dataset.control);
  });
});

// Initialize with default control
selectControl('createTask');

if (btnResyncSystem) {
  btnResyncSystem.addEventListener('click', () => {
    sendControl('getOverview', {});
  });
}

function appendLog(cls, prefix, text) {
  const div = document.createElement('div');
  div.className = cls;
  const ts = new Date().toLocaleTimeString();
  div.textContent = `[${ts}] ${prefix} ${text}`;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function formatJsonSummary(value) {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `${value.length} item(s)`;
  const entries = Object.entries(value).slice(0, 3).map(([key, item]) => `${key}: ${String(item)}`);
  return entries.join(' · ') || '—';
}

function updateConnectionCard() {
  connectionState.textContent = ws ? 'Connected' : 'Disconnected';
  connectionDetail.textContent = currentUrl;
}

function updateSystemCard() {
  const enabled = uiState.system.enabled;
  const hasNotifications = uiState.system.notificationActive;

  systemEnabledPill.textContent = enabled ? 'enabled' : 'disabled';
  systemEnabledPill.className = `pill ${enabled ? '' : 'pill-muted'}`.trim();

  systemNotificationsPill.textContent = hasNotifications ? 'notifications active' : 'notifications idle';
  systemNotificationsPill.className = `pill ${hasNotifications ? '' : 'pill-muted'}`.trim();

  systemStatusText.textContent = enabled
    ? 'Server status is available and the demo can emit notifications.'
    : 'Waiting for a server status message.';
}

function updateNotificationsCard() {
  const count = uiState.notifications.length;
  notificationCount.textContent = String(count);
  notificationSummary.textContent = count > 0
    ? `${count} active notification${count === 1 ? '' : 's'}`
    : 'No active notifications';
}

function updateTasksCard() {
  const total = uiState.tasks.length;
  const inProgress = uiState.tasks.filter((task) => task.status !== 'Done').length;
  const completed = uiState.tasks.filter((task) => task.completed).length;

  taskCount.textContent = String(total);
  taskSummary.textContent = `${inProgress} in progress · ${completed} completed`;
}

function updateLastTaskEventCard() {
  const event = uiState.lastTaskEvent;

  if (!event) {
    lastTaskEventName.textContent = 'No event yet';
    lastTaskEventDetail.textContent = 'Send a task control to populate this card.';
    return;
  }

  lastTaskEventName.textContent = `${event.name}${event.taskId !== undefined ? ` #${event.taskId}` : ''}`;
  lastTaskEventDetail.textContent = event.detail;
}

function updateFeedCard() {
  if (uiState.feed.length === 0) {
    notificationFeed.innerHTML = '<div class="feed-empty">No notifications yet.</div>';
    return;
  }

  notificationFeed.innerHTML = uiState.feed.map((item) => `
    <article class="feed-item">
      <div class="feed-item-title">
        <strong>${escapeHtml(item.name)}</strong>
        <span>${escapeHtml(item.time)}</span>
      </div>
      <div>${escapeHtml(item.summary)}</div>
      <div class="feed-item-meta">${escapeHtml(item.meta)}</div>
    </article>
  `).join('');
}

function pushFeed(name, summary, meta) {
  uiState.feed.unshift({
    name,
    summary,
    meta,
    time: new Date().toLocaleTimeString(),
  });
  uiState.feed = uiState.feed.slice(0, 6);
  updateFeedCard();
}

function upsertTask(taskUpdate) {
  if (!taskUpdate || typeof taskUpdate.taskId !== 'number') return;

  const index = uiState.tasks.findIndex((task) => task.taskId === taskUpdate.taskId);
  const nextTask = index >= 0
    ? { ...uiState.tasks[index], ...taskUpdate }
    : { ...taskUpdate };

  if (index >= 0) {
    uiState.tasks[index] = nextTask;
  } else {
    uiState.tasks.unshift(nextTask);
  }

  updateTasksCard();
}

function setTasksFromList(taskList) {
  uiState.tasks = Array.isArray(taskList) ? taskList : [];
  updateTasksCard();
}

function setNotificationsFromList(notifications) {
  uiState.notifications = Array.isArray(notifications) ? notifications : [];
  uiState.system.notificationActive = uiState.notifications.length > 0;
  updateNotificationsCard();
  updateSystemCard();
}

function setSystemFromStatus(status) {
  if (status && typeof status === 'object') {
    uiState.system.enabled = Boolean(status.enabled);
    uiState.system.notificationActive = Boolean(status.notificationActive);
  }
  updateSystemCard();
}

function setTaskEvent(name, data) {
  const taskId = data && typeof data.taskId === 'number' ? data.taskId : undefined;
  const taskStatus = data && typeof data.taskStatus === 'object' ? data.taskStatus : undefined;
  const statusValue = taskStatus && typeof taskStatus.status === 'string' ? taskStatus.status : undefined;
  const completed = taskStatus && typeof taskStatus.completed === 'boolean' ? taskStatus.completed : undefined;

  uiState.lastTaskEvent = {
    name,
    taskId,
    detail: statusValue
      ? `${statusValue}${completed ? ' · completed' : ''}`
      : formatJsonSummary(data),
  };

  updateLastTaskEventCard();
}

function setResponseSummary(name, data) {
  uiState.lastResponse = { name, data };
}

function setConnected(connected) {
  dot.className = 'dot ' + (connected ? 'connected' : 'disconnected');
  currentUrl = wsUrl.value.trim() || 'ws://localhost:3000';
  statusText.textContent = connected ? `Connected to ${currentUrl}` : 'Disconnected';
  btnConnect.disabled = connected;
  btnDisconnect.disabled = !connected;
  btnSend.disabled = !connected;
  btnSequence.disabled = !connected;
  btnResyncSystem.disabled = !connected;
  updateConnectionCard();
}

function sendControl(name, data) {
  const msg = { type: 'control', name, data };
  lastSentControl = { name, data };
  const taskId = Number(data && data.taskId);
  const hasTaskId = Number.isFinite(taskId);

  if (name === 'createTask' && hasTaskId) {
    upsertTask({
      taskId,
      title: data.title ?? 'Untitled',
      assignee: data.assignee,
      status: 'Pending',
      completed: false,
    });
  }

  if (name === 'moveToTodo' && hasTaskId) {
    upsertTask({ taskId, status: 'ToDo' });
  }

  if (name === 'startTask' && hasTaskId) {
    upsertTask({ taskId, status: 'InProgress' });
  }

  if (name === 'markInReview' && hasTaskId) {
    upsertTask({ taskId, status: 'InReview' });
  }

  if (name === 'completeTask' && hasTaskId) {
    upsertTask({ taskId, status: 'Done', completed: true, result: 'Success' });
  }

  ws.send(JSON.stringify(msg));
  appendLog('log-sent', '→ SENT', JSON.stringify(msg));
}

function refreshTasksFromServer() {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  setTimeout(() => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      sendControl('listTasks', {});
    }
  }, 0);
}

btnConnect.addEventListener('click', () => {
  const url = wsUrl.value.trim() || 'ws://localhost:3000';
  currentUrl = url;

  if (!/^wss?:\/\//i.test(url)) {
    appendLog('log-error', '!', 'WebSocket URL must start with ws:// or wss://');
    return;
  }

  ws = new WebSocket(url);
  appendLog('log-info', '...', 'Connecting...');
  updateConnectionCard();

  ws.addEventListener('open', () => {
    setConnected(true);
    appendLog('log-info', '✓', 'Connected');
    sendControl('getOverview', {});
    sendControl('getNotifications', {});
    sendControl('listTasks', {});
  });

  ws.addEventListener('message', (e) => {
    const msg = JSON.parse(e.data);
    const cls = msg.type === 'notification' ? 'log-notif' : 'log-recv';
    const prefix = msg.type === 'notification' ? '← NOTIF' : '← RESP';
    appendLog(cls, prefix + ` [${msg.name}]`, JSON.stringify(msg.data, null, 2));

    if (msg.type === 'notification') {
      if (msg.name === 'status' && msg.data && typeof msg.data === 'object') {
        setSystemFromStatus(msg.data.status);
      }

      if (msg.name === 'notificationList' && msg.data && typeof msg.data === 'object') {
        setNotificationsFromList(msg.data.notifications);
      }

      if (msg.name === 'taskStatusChanged' || msg.name === 'taskCompleted') {
        setTaskEvent(msg.name, msg.data || {});
        if (msg.data && typeof msg.data.taskStatus === 'object') {
          upsertTask({ taskId: msg.data.taskId, ...msg.data.taskStatus });
        }
        pushFeed(msg.name, formatJsonSummary(msg.data.taskStatus), `taskId: ${msg.data.taskId ?? '—'}`);
      }

      if (msg.name === 'reviewRequest' || msg.name === 'verificationRequest') {
        pushFeed(msg.name, 'Workflow request received', formatJsonSummary(msg.data));
      }

      if (msg.name === 'status') {
        pushFeed(msg.name, 'System status updated', formatJsonSummary(msg.data.status));
      }
    }

    if (msg.type === 'response') {
      setResponseSummary(msg.name, msg.data || {});

      if (msg.name === 'getOverview' && msg.data && typeof msg.data === 'object') {
        setSystemFromStatus(msg.data.status);
      }

      if (msg.name === 'getNotifications' && msg.data && typeof msg.data === 'object') {
        setNotificationsFromList(msg.data.notifications);
      }

      if (msg.name === 'listTasks' && msg.data && typeof msg.data === 'object') {
        setTasksFromList(msg.data.taskList);
      }

      if (msg.name === 'createTask' || msg.name === 'moveToTodo' || msg.name === 'startTask' || msg.name === 'markInReview' || msg.name === 'completeTask') {
        if (msg.name === 'createTask') {
          const taskId = typeof msg.data?.taskId === 'number' ? msg.data.taskId : undefined;
          if (taskId !== undefined) {
            upsertTask({
              taskId,
              title: lastSentControl && lastSentControl.name === 'createTask' ? (lastSentControl.data.title ?? 'Untitled') : 'Untitled',
              assignee: lastSentControl && lastSentControl.name === 'createTask' ? lastSentControl.data.assignee : undefined,
              status: 'Pending',
              completed: false,
            });
          }
        }

        pushFeed(msg.name, `Response: ${formatJsonSummary(msg.data)}`, 'Control completed');
        refreshTasksFromServer();
      }

      if (msg.name === 'clearNotifications') {
        setNotificationsFromList([]);
        pushFeed(msg.name, 'Notifications cleared', 'Server state reset');
      }
    }
  });

  ws.addEventListener('close', () => {
    setConnected(false);
    appendLog('log-info', '✕', 'Disconnected');
    ws = null;
  });

  ws.addEventListener('error', () => {
    appendLog('log-error', '!', 'Connection error — is the demo server running?');
  });
});

btnDisconnect.addEventListener('click', () => {
  if (ws) ws.close();
});

btnSend.addEventListener('click', () => {
  let data;
  try {
    data = JSON.parse(cmdData.value);
  } catch {
    appendLog('log-error', '!', 'Invalid JSON in data field');
    return;
  }
  sendControl(selectedControl, data);
});

// Quick sequence: createTask → moveToTodo → startTask → markInReview → completeTask
if (btnSequence) {
  btnSequence.addEventListener('click', () => {
    const steps = [
      { name: 'createTask', data: { title: 'Write spec', assignee: 'alice', taskId: 1 } },
      { name: 'moveToTodo', data: { taskId: 1 } },
      { name: 'startTask', data: { taskId: 1 } },
      { name: 'markInReview', data: { taskId: 1 } },
      { name: 'completeTask', data: { taskId: 1 } },
    ];
    appendLog('log-info', '▶', 'Running task sequence...');
    steps.forEach((s, i) => {
      setTimeout(() => sendControl(s.name, s.data), i * 700);
    });
  });
}

if (btnClearLog) {
  btnClearLog.addEventListener('click', () => {
    log.innerHTML = '';
  });
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function setLeftWidth(px) {
  const next = clamp(px, layout.minLeft, Math.min(layout.maxLeft, window.innerWidth - 360));
  document.documentElement.style.setProperty('--left-panel-width', `${next}px`);
}

function setTopHeight(px) {
  const viewport = window.innerHeight;
  const max = Math.max(layout.minTop + 40, viewport - 230);
  const next = clamp(px, layout.minTop, max);
  document.documentElement.style.setProperty('--top-zone-height', `${next}px`);
}

function startVerticalResize(startX) {
  const base = splitterVertical.getBoundingClientRect().left;
  splitterVertical.classList.add('is-active');

  function onMove(event) {
    const delta = event.clientX - startX;
    setLeftWidth(base + delta);
  }

  function onUp() {
    splitterVertical.classList.remove('is-active');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  }

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

function startHorizontalResize(startY) {
  const base = splitterHorizontal.getBoundingClientRect().top;
  splitterHorizontal.classList.add('is-active');

  function onMove(event) {
    const delta = event.clientY - startY;
    setTopHeight(base + delta);
  }

  function onUp() {
    splitterHorizontal.classList.remove('is-active');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  }

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
}

splitterVertical.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  startVerticalResize(event.clientX);
});

splitterHorizontal.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  startHorizontalResize(event.clientY);
});

function recomputeTopHeightFromLayout() {
  const workspaceRect = workspace.getBoundingClientRect();
  const splitterRect = splitterHorizontal.getBoundingClientRect();

  const topHeight = splitterRect.top - workspaceRect.top;

  setTopHeight(topHeight);
}

window.addEventListener('resize', () => {
  const leftValue = parseFloat(
    getComputedStyle(document.documentElement)
      .getPropertyValue('--left-panel-width')
  ) || 360;

  setLeftWidth(leftValue);
  recomputeTopHeightFromLayout();
});


updateConnectionCard();
updateSystemCard();
updateNotificationsCard();
updateTasksCard();
updateLastTaskEventCard();
updateFeedCard();
setConnected(false);
window.addEventListener('load', () => {
  recomputeTopHeightFromLayout();
});

# Demo WebSocket Server
A demo server that serves a simple WebSocket API for development and testing.

## Quick Start
```bash
    cd websocket-api-client
    npm install        # installs ws dependency
    npm run demo       # starts demo server on http://localhost:3000
```

Then open **http://localhost:3000** in your browser to access the test UI.

## What It Does
- Listens on `http://localhost:3000` (configurable via `PORT` env var)
-- Serves the demo UI (HTML, CSS, JS) on HTTP
- Handles WebSocket connections on the same port
-- Implements a task-centric API with simple controls
  - **Controls**: createTask, moveToTodo, startTask, markInReview, completeTask, requestReview, requestVerification, getOverview, getNotifications, clearNotifications, listTasks
  - **Responses**: One immediate control response (`Completed` or `Failed`)
  - **Notifications**: status, notificationList, taskStatusChanged, taskCompleted, reviewRequest, verificationRequest
  - Sends periodic notifications and review/verification requests

## Manual Testing
Connect any WebSocket client and send JSON controls:
```json
  {"type":"control","name":"getOverview","data":{}}
  {"type":"control","name":"createTask","data":{"title":"Write spec","assignee":"alice","taskId":1}}
  {"type":"control","name":"moveToTodo","data":{"taskId":1}}
  {"type":"control","name":"startTask","data":{"taskId":1}}
  {"type":"control","name":"markInReview","data":{"taskId":1}}
  {"type":"control","name":"completeTask","data":{"taskId":1}}
  {"type":"control","name":"clearNotifications","data":{}}
```

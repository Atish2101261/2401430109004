# Notification App – Backend

Node.js/Express REST API with real-time WebSocket support.

## Setup

```bash
cd notification_app_be
npm install
npm run dev        # development (nodemon)
# or
npm start          # production
```

Server starts on **http://localhost:3001**

## API Reference

| Method | Endpoint                            | Description              |
|--------|-------------------------------------|--------------------------|
| GET    | `/api/notifications`                | List all notifications   |
| GET    | `/api/notifications/:id`            | Get single notification  |
| POST   | `/api/notifications`                | Create notification      |
| PATCH  | `/api/notifications/read-all`       | Mark all as read         |
| PATCH  | `/api/notifications/:id/read`       | Mark one as read         |
| DELETE | `/api/notifications`                | Delete all               |
| DELETE | `/api/notifications/:id`            | Delete one               |
| GET    | `/health`                           | Health check             |

### POST /api/notifications — Body

```json
{
  "title":   "Server Alert",
  "message": "CPU usage above 90%",
  "type":    "alert"
}
```

`type` must be one of: `info` | `success` | `warning` | `alert`

## WebSocket

Connect to `ws://localhost:3001/ws`

Events received from server:

| Event         | Payload                             |
|---------------|-------------------------------------|
| `connected`   | `{ message: "Connected..." }`       |
| `notification`| Full notification object            |
| `read`        | `{ id, isRead: true }`              |
| `read-all`    | `null`                              |
| `delete`      | `{ id }`                            |
| `delete-all`  | `null`                              |

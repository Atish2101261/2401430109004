# Notification System Design

## Overview

This document describes the architecture and design decisions for a scalable, real-time notification system.

---

## 1. Goals

- Deliver **real-time notifications** to users with sub-second latency.
- Support multiple notification **types**: Info, Warning, Alert, Success.
- Allow users to **filter**, **mark as read**, and **delete** notifications.
- Be **horizontally scalable** to handle thousands of concurrent users.
- Provide a clean **REST API** and a **WebSocket** channel for push delivery.

---

## 2. High-Level Architecture

```
┌────────────────────────────────────────────────────────────┐
│                        Clients (Browser)                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         React Frontend (Vite)                        │  │
│  │  - WebSocket connection for real-time events         │  │
│  │  - REST calls for CRUD operations                    │  │
│  └─────────────────┬──────────────────────────────────--┘  │
└────────────────────│───────────────────────────────────────┘
                     │ HTTP / WebSocket
┌────────────────────▼───────────────────────────────────────┐
│                  API Gateway / Load Balancer                │
│               (Nginx / AWS ALB in production)               │
└────────────────────┬───────────────────────────────────────┘
                     │
┌────────────────────▼───────────────────────────────────────┐
│              Node.js / Express Backend                      │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Logging Middleware  →  Request Logger               │   │
│  │  /api/notifications  →  Notification Routes         │   │
│  │  WebSocket Server (ws)  →  Real-time broadcast      │   │
│  └───────────────────────┬─────────────────────────────┘   │
└──────────────────────────│─────────────────────────────────┘
                           │
          ┌────────────────▼────────────────┐
          │         Data Layer               │
          │  In-memory store (dev)           │
          │  MongoDB / PostgreSQL (prod)     │
          └──────────────────────────────────┘
```

---

## 3. Component Breakdown

### 3.1 Logging Middleware (`logging_middleware/`)

A reusable Express middleware that intercepts every HTTP request and logs:

| Field         | Description                        |
|---------------|------------------------------------|
| `timestamp`   | ISO 8601 datetime                  |
| `method`      | HTTP verb (GET, POST, …)           |
| `url`         | Request path + query string        |
| `status`      | HTTP response status code          |
| `responseTime`| Duration in milliseconds           |
| `ip`          | Client IP address                  |
| `userAgent`   | Browser / client user-agent string |

**Output format:** Structured JSON (stdout) — easy to pipe to log aggregators (Datadog, CloudWatch, ELK).

---

### 3.2 Backend (`notification_app_be/`)

#### REST Endpoints

| Method | Endpoint                          | Description                        |
|--------|-----------------------------------|------------------------------------|
| GET    | `/api/notifications`              | List all notifications             |
| GET    | `/api/notifications/:id`          | Get a single notification          |
| POST   | `/api/notifications`              | Create a new notification          |
| PATCH  | `/api/notifications/:id/read`     | Mark a notification as read        |
| PATCH  | `/api/notifications/read-all`     | Mark all notifications as read     |
| DELETE | `/api/notifications/:id`          | Delete a notification              |
| DELETE | `/api/notifications`              | Delete all notifications           |

#### WebSocket Events

| Event         | Direction       | Payload                            |
|---------------|-----------------|------------------------------------|
| `connected`   | Server → Client | `{ message: "Connected" }`         |
| `notification`| Server → Client | Full notification object           |
| `read`        | Server → Client | `{ id, isRead: true }`             |
| `delete`      | Server → Client | `{ id }`                           |

#### Notification Schema

```json
{
  "id":        "uuid-v4",
  "title":     "string",
  "message":   "string",
  "type":      "info | success | warning | alert",
  "isRead":    false,
  "createdAt": "ISO 8601"
}
```

---

### 3.3 Frontend (`notification_app_fe/`)

Built with **React + Vite** using vanilla CSS with a premium dark glassmorphism theme.

**Key UI Features:**
- 🔔 **Notification Bell** with animated unread badge counter
- 📋 **Notification List Panel** with smooth slide-in animation
- 🏷️ **Filter Bar** – filter by type (All / Info / Success / Warning / Alert) and status (All / Unread)
- ✅ **Mark as read** on click; **Mark all as read** button
- 🗑️ **Delete** individual notifications
- ⚡ **Real-time push** — new notifications appear instantly via WebSocket

---

## 4. Data Flow

```
User creates notification
        │
        ▼
POST /api/notifications
        │
        ▼
Controller validates & stores → Assigns UUID + timestamp
        │
        ├──→ HTTP 201 response to caller
        │
        └──→ WebSocket broadcast to ALL connected clients
                    │
                    ▼
             Frontend receives event
                    │
                    ▼
         Notification appears in real-time UI
```

---

## 5. Scalability Considerations

| Concern             | Dev Approach           | Production Approach                      |
|---------------------|------------------------|------------------------------------------|
| Data persistence    | In-memory JS array     | MongoDB / PostgreSQL with indexing       |
| WebSocket scaling   | Single ws server       | Redis Pub/Sub + Socket.io adapter        |
| Authentication      | None                   | JWT tokens, middleware auth guard        |
| Rate limiting       | None                   | `express-rate-limit` middleware          |
| Logging             | Console JSON           | Fluentd / CloudWatch / ELK stack         |
| Deployment          | Local Node             | Docker + Kubernetes / AWS ECS            |

---

## 6. Security Considerations

- **CORS** configured to allow only known frontend origins.
- **Input validation** on all POST/PATCH request bodies.
- **Environment variables** for sensitive config (port, DB URI, JWT secret) — never committed to Git.
- **Helmet.js** in production to set secure HTTP headers.

---

## 7. Future Enhancements

- User-specific notification channels (per-user WebSocket rooms).
- Email / SMS delivery via Twilio / SendGrid for critical alerts.
- Notification scheduling (delayed delivery).
- Read receipts and delivery acknowledgement.
- Push notifications via Web Push API (service workers).

---

*Document prepared for Full Stack Track Submission.*

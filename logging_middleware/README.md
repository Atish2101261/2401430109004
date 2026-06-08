# Logging Middleware

A lightweight, zero-dependency Express middleware that logs every HTTP request and response as structured JSON.

## Usage

```js
const express = require('express');
const logger  = require('./logging_middleware');

const app = express();
app.use(express.json());
app.use(logger);          // ← add after body-parser, before routes

app.get('/', (req, res) => res.json({ hello: 'world' }));
app.listen(3000);
```

## Log Format

Each request produces one JSON line on `stdout`:

```json
{
  "timestamp":     "2026-06-08T05:00:00.000Z",
  "method":        "POST",
  "url":           "/api/notifications",
  "status":        201,
  "responseTime":  "3.42ms",
  "ip":            "::1",
  "userAgent":     "Mozilla/5.0 ...",
  "contentLength": "128",
  "requestBody":   "{\"title\":\"Alert\",\"message\":\"Server down\"}"
}
```

## Fields

| Field           | Type   | Description                            |
|-----------------|--------|----------------------------------------|
| `timestamp`     | string | ISO 8601 date-time of the request      |
| `method`        | string | HTTP method                            |
| `url`           | string | Request path and query string          |
| `status`        | number | HTTP response status code              |
| `responseTime`  | string | Time taken to send response (ms)       |
| `ip`            | string | Client IP address                      |
| `userAgent`     | string | Client User-Agent header               |
| `contentLength` | string | Response body size in bytes            |
| `requestBody`   | string | Serialized request body (if present)   |

'use strict';

const http    = require('http');
const express = require('express');
const cors    = require('cors');
const { WebSocketServer } = require('ws');

const logger        = require('./middleware/logger');
const notifRoutes   = require('./routes/notifications');
const { setBroadcast } = require('./controllers/notificationController');

const PORT            = process.env.PORT || 3001;
const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

// ── Express App ─────────────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: FRONTEND_ORIGIN, methods: ['GET', 'POST', 'PATCH', 'DELETE'] }));
app.use(express.json());
app.use(logger);   // ← logging middleware from logging_middleware/

// Routes
app.use('/api/notifications', notifRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// 404 handler
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// ── HTTP + WebSocket Server ──────────────────────────────────────────────────
const server = http.createServer(app);
const wss    = new WebSocketServer({ server, path: '/ws' });

/** Broadcast a message to all connected WS clients */
function broadcast(payload) {
  const data = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.send(data);
    }
  });
}

// Inject broadcast into the controller
setBroadcast(broadcast);

wss.on('connection', (ws) => {
  console.log('[WS] Client connected. Total:', wss.clients.size);
  ws.send(JSON.stringify({ event: 'connected', data: { message: 'Connected to Notification Service' } }));

  ws.on('close', () => {
    console.log('[WS] Client disconnected. Total:', wss.clients.size);
  });

  ws.on('error', (err) => {
    console.error('[WS] Error:', err.message);
  });
});

// ── Start ────────────────────────────────────────────────────────────────────
server.listen(PORT, () => {
  console.log(`\n🚀 Notification Backend running`);
  console.log(`   REST API : http://localhost:${PORT}/api/notifications`);
  console.log(`   WebSocket: ws://localhost:${PORT}/ws`);
  console.log(`   Health   : http://localhost:${PORT}/health\n`);
});

'use strict';

const Notification = require('../models/notification');

/** Shared WebSocket broadcast helper — injected at startup */
let broadcast = null;

function setBroadcast(fn) {
  broadcast = fn;
}

// ── GET /api/notifications ─────────────────────────────────────────────────
function getAll(req, res) {
  const notifications = Notification.findAll();
  return res.json({
    success: true,
    count: notifications.length,
    unread: Notification.unreadCount(),
    data: notifications,
  });
}

// ── GET /api/notifications/:id ─────────────────────────────────────────────
function getOne(req, res) {
  const notification = Notification.findById(req.params.id);
  if (!notification) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  return res.json({ success: true, data: notification });
}

// ── POST /api/notifications ────────────────────────────────────────────────
function create(req, res) {
  const { title, message, type } = req.body || {};

  if (!title || !message) {
    return res.status(400).json({
      success: false,
      message: 'Fields "title" and "message" are required.',
    });
  }

  const validTypes = ['info', 'success', 'warning', 'alert'];
  if (type && !validTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      message: `"type" must be one of: ${validTypes.join(', ')}.`,
    });
  }

  const notification = Notification.create({ title, message, type });

  // Broadcast to all WebSocket clients
  if (broadcast) {
    broadcast({ event: 'notification', data: notification });
  }

  return res.status(201).json({ success: true, data: notification });
}

// ── PATCH /api/notifications/read-all ─────────────────────────────────────
function markAllRead(req, res) {
  const all = Notification.markAllRead();
  if (broadcast) {
    broadcast({ event: 'read-all', data: null });
  }
  return res.json({ success: true, count: all.length, data: all });
}

// ── PATCH /api/notifications/:id/read ─────────────────────────────────────
function markRead(req, res) {
  const notification = Notification.markRead(req.params.id);
  if (!notification) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  if (broadcast) {
    broadcast({ event: 'read', data: { id: notification.id, isRead: true } });
  }
  return res.json({ success: true, data: notification });
}

// ── DELETE /api/notifications ──────────────────────────────────────────────
function deleteAll(req, res) {
  Notification.deleteAll();
  if (broadcast) {
    broadcast({ event: 'delete-all', data: null });
  }
  return res.json({ success: true, message: 'All notifications deleted.' });
}

// ── DELETE /api/notifications/:id ─────────────────────────────────────────
function deleteOne(req, res) {
  const deleted = Notification.delete(req.params.id);
  if (!deleted) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  if (broadcast) {
    broadcast({ event: 'delete', data: { id: req.params.id } });
  }
  return res.status(200).json({ success: true, message: 'Notification deleted.' });
}

module.exports = { getAll, getOne, create, markRead, markAllRead, deleteOne, deleteAll, setBroadcast };

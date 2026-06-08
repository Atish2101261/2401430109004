import React, { useState, useEffect, useCallback, useRef } from 'react';
import NotificationBell from './components/NotificationBell';
import NotificationList from './components/NotificationList';
import FilterBar from './components/FilterBar';

const API_BASE = 'http://localhost:3001/api';
const WS_URL   = 'ws://localhost:3001/ws';

const TYPE_ICONS = { info: 'ℹ️', success: '✅', warning: '⚠️', alert: '🚨' };

// ── Toast helper ──────────────────────────────────────────────────────────────
function Toast({ toast }) {
  return (
    <div className={`toast ${toast.type}`} role="alert">
      <span className="toast-icon">{TYPE_ICONS[toast.type] || '🔔'}</span>
      <div className="toast-content">
        <div className="toast-title">{toast.title}</div>
        <div className="toast-msg">{toast.message}</div>
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [notifications, setNotifications] = useState([]);
  const [wsConnected, setWsConnected]     = useState(false);
  const [typeFilter, setTypeFilter]       = useState('all');
  const [statusFilter, setStatusFilter]   = useState('all');
  const [toasts, setToasts]               = useState([]);

  // Create form state
  const [form, setForm] = useState({ title: '', message: '', type: 'info' });
  const [submitting, setSubmitting] = useState(false);

  const wsRef = useRef(null);

  // ── Toast helper ─────────────────────────────────────────────────────────
  const addToast = useCallback((notification) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { ...notification, _toastId: id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t._toastId !== id));
    }, 4000);
  }, []);

  // ── Fetch all notifications ───────────────────────────────────────────────
  const fetchNotifications = useCallback(async () => {
    try {
      const res  = await fetch(`${API_BASE}/notifications`);
      const data = await res.json();
      if (data.success) setNotifications(data.data);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    }
  }, []);

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  // ── WebSocket ─────────────────────────────────────────────────────────────
  useEffect(() => {
    function connect() {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen  = () => setWsConnected(true);
      ws.onclose = () => {
        setWsConnected(false);
        setTimeout(connect, 3000); // reconnect
      };
      ws.onerror = () => ws.close();

      ws.onmessage = (event) => {
        try {
          const { event: evtType, data } = JSON.parse(event.data);

          if (evtType === 'notification') {
            setNotifications((prev) => [data, ...prev]);
            addToast(data);
          } else if (evtType === 'read') {
            setNotifications((prev) =>
              prev.map((n) => (n.id === data.id ? { ...n, isRead: true } : n))
            );
          } else if (evtType === 'read-all') {
            setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
          } else if (evtType === 'delete') {
            setNotifications((prev) => prev.filter((n) => n.id !== data.id));
          } else if (evtType === 'delete-all') {
            setNotifications([]);
          }
        } catch (e) {
          console.error('WS parse error', e);
        }
      };
    }

    connect();
    return () => wsRef.current?.close();
  }, [addToast]);

  // ── CRUD handlers ─────────────────────────────────────────────────────────
  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return;
    setSubmitting(true);
    try {
      await fetch(`${API_BASE}/notifications`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(form),
      });
      setForm({ title: '', message: '', type: 'info' });
    } catch (err) {
      console.error('Create failed:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkRead = useCallback(async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}/read`, { method: 'PATCH' });
    } catch (err) { console.error(err); }
  }, []);

  const handleMarkAllRead = useCallback(async () => {
    try {
      await fetch(`${API_BASE}/notifications/read-all`, { method: 'PATCH' });
    } catch (err) { console.error(err); }
  }, []);

  const handleDelete = useCallback(async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/${id}`, { method: 'DELETE' });
    } catch (err) { console.error(err); }
  }, []);

  const handleDeleteAll = useCallback(async () => {
    if (!window.confirm('Delete all notifications?')) return;
    try {
      await fetch(`${API_BASE}/notifications`, { method: 'DELETE' });
    } catch (err) { console.error(err); }
  }, []);

  // ── Derived stats ──────────────────────────────────────────────────────────
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const alertCount  = notifications.filter((n) => n.type === 'alert' && !n.isRead).length;

  // ── Filtered list ──────────────────────────────────────────────────────────
  const filtered = notifications.filter((n) => {
    const byType   = typeFilter === 'all'   || n.type === typeFilter;
    const byStatus = statusFilter === 'all' || (statusFilter === 'unread' ? !n.isRead : n.isRead);
    return byType && byStatus;
  });

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="app-layout">
      {/* ── Navbar ── */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="navbar-logo">A</div>
          <div>
            <div className="navbar-title">Portal</div>
            <div className="navbar-subtitle">Notification Center</div>
          </div>
        </div>

        <div className="navbar-right">
          {/* WS status */}
          <div className="ws-status">
            <div className={`ws-dot ${wsConnected ? 'connected' : ''}`} />
            <span>{wsConnected ? 'Live' : 'Connecting…'}</span>
          </div>

          {/* Bell */}
          <NotificationBell unreadCount={unreadCount} />
        </div>
      </nav>

      {/* ── Main ── */}
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Notification Center</h1>
          <p className="page-desc">
            Real-time notifications powered by WebSocket. Click a notification to mark it as read.
          </p>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-label">Total</span>
            <span className="stat-value brand">{notifications.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Unread</span>
            <span className="stat-value info">{unreadCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Critical Alerts</span>
            <span className="stat-value alert">{alertCount}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Showing</span>
            <span className="stat-value">{filtered.length}</span>
          </div>
        </div>

        {/* Create Form */}
        <form className="create-form" onSubmit={handleCreate} id="create-notification-form">
          <div className="create-form-title">+ Send Notification</div>
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="notif-title">Title</label>
              <input
                id="notif-title"
                className="form-input"
                type="text"
                placeholder="Notification title…"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="notif-message">Message</label>
              <input
                id="notif-message"
                className="form-input"
                type="text"
                placeholder="Notification message…"
                value={form.message}
                onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="notif-type">Type</label>
              <select
                id="notif-type"
                className="form-select"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option value="info">ℹ️ Info</option>
                <option value="success">✅ Success</option>
                <option value="warning">⚠️ Warning</option>
                <option value="alert">🚨 Alert</option>
              </select>
            </div>
            <button
              id="send-notification-btn"
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Sending…' : '⚡ Send'}
            </button>
          </div>
        </form>

        {/* Filter Bar + List */}
        <FilterBar
          typeFilter={typeFilter}
          statusFilter={statusFilter}
          onTypeChange={setTypeFilter}
          onStatusChange={setStatusFilter}
          onMarkAllRead={handleMarkAllRead}
          onDeleteAll={handleDeleteAll}
        />

        <NotificationList
          notifications={filtered}
          onMarkRead={handleMarkRead}
          onDelete={handleDelete}
        />
      </main>

      {/* ── Toast Container ── */}
      <div className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <Toast key={t._toastId} toast={t} />
        ))}
      </div>
    </div>
  );
}

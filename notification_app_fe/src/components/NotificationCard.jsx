import React from 'react';

const TYPE_ICONS = {
  info:    'ℹ️',
  success: '✅',
  warning: '⚠️',
  alert:   '🚨',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60)  return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60)  return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24)  return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationCard({ notification, onMarkRead, onDelete }) {
  const { id, title, message, type, isRead, createdAt } = notification;

  return (
    <div
      className={`notif-card ${type} ${isRead ? 'read' : 'unread'}`}
      onClick={() => !isRead && onMarkRead(id)}
      role="article"
      aria-label={`${type} notification: ${title}`}
    >
      {/* Type Icon */}
      <div className="notif-icon" aria-hidden="true">
        {TYPE_ICONS[type] || '🔔'}
      </div>

      {/* Body */}
      <div className="notif-body">
        <div className="notif-header">
          <span className="notif-title">{title}</span>
          {!isRead && <span className="notif-unread-dot" aria-label="Unread" />}
        </div>
        <p className="notif-message">{message}</p>
        <div className="notif-footer">
          <span className="notif-time">{timeAgo(createdAt)}</span>
          <span className="notif-badge">{type}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="notif-actions" onClick={(e) => e.stopPropagation()}>
        {!isRead && (
          <button
            id={`mark-read-${id}`}
            className="btn-icon"
            title="Mark as read"
            onClick={() => onMarkRead(id)}
            aria-label="Mark as read"
          >
            ✓
          </button>
        )}
        <button
          id={`delete-notif-${id}`}
          className="btn-icon danger"
          title="Delete"
          onClick={() => onDelete(id)}
          aria-label="Delete notification"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

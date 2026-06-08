import React from 'react';
import NotificationCard from './NotificationCard';

export default function NotificationList({ notifications, onMarkRead, onDelete }) {
  if (notifications.length === 0) {
    return (
      <div className="notif-empty">
        <div className="notif-empty-icon">🔔</div>
        <p className="notif-empty-text">No notifications to show</p>
      </div>
    );
  }

  return (
    <div className="notif-list" role="list" aria-label="Notifications">
      {notifications.map((n) => (
        <NotificationCard
          key={n.id}
          notification={n}
          onMarkRead={onMarkRead}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}

import React from 'react';

export default function NotificationBell({ unreadCount }) {
  return (
    <div className="bell-wrapper" aria-label={`${unreadCount} unread notifications`}>
      <button className="bell-btn" id="notification-bell" aria-label="Notification bell">
        🔔
      </button>
      {unreadCount > 0 && (
        <span className="bell-badge" key={unreadCount}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </div>
  );
}

import React from 'react';

const TYPE_FILTERS = ['all', 'info', 'success', 'warning', 'alert'];
const STATUS_FILTERS = ['all', 'unread', 'read'];

export default function FilterBar({ typeFilter, statusFilter, onTypeChange, onStatusChange, onMarkAllRead, onDeleteAll }) {
  return (
    <div className="filter-bar">
      {/* Type filter pills */}
      <div className="filter-group" role="group" aria-label="Filter by type">
        {TYPE_FILTERS.map((f) => (
          <button
            key={f}
            id={`filter-type-${f}`}
            className={`filter-btn ${typeFilter === f ? `active ${f}` : ''}`}
            onClick={() => onTypeChange(f)}
            aria-pressed={typeFilter === f}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Status filter pills */}
      <div className="filter-group" role="group" aria-label="Filter by status">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f}
            id={`filter-status-${f}`}
            className={`filter-btn ${statusFilter === f ? 'active' : ''}`}
            onClick={() => onStatusChange(f)}
            aria-pressed={statusFilter === f}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {/* Bulk actions */}
      <div className="filter-actions">
        <button id="mark-all-read-btn" className="btn btn-ghost btn-sm" onClick={onMarkAllRead}>
          ✓ Mark all read
        </button>
        <button id="delete-all-btn" className="btn btn-danger btn-sm" onClick={onDeleteAll}>
          🗑 Clear all
        </button>
      </div>
    </div>
  );
}

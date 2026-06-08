'use strict';

const { v4: uuidv4 } = require('uuid');

/**
 * In-memory notification store.
 * In production, replace with a MongoDB/PostgreSQL repository.
 */
const notifications = [];

// Seed with some initial sample data
const seedData = [
  {
    title: 'Welcome to Notification Center',
    message: 'Your notification system is up and running.',
    type: 'success',
  },
  {
    title: 'System Maintenance',
    message: 'Scheduled maintenance on Sunday 2 AM–4 AM IST.',
    type: 'warning',
  },
  {
    title: 'New Lab Report Available',
    message: 'Patient ID #10234 has a new lab report ready for review.',
    type: 'info',
  },
];

seedData.forEach((n) => {
  notifications.push({
    id: uuidv4(),
    title: n.title,
    message: n.message,
    type: n.type,
    isRead: false,
    createdAt: new Date().toISOString(),
  });
});

/**
 * Notification model — thin wrapper around the in-memory array.
 */
const Notification = {
  /** @returns {object[]} */
  findAll() {
    return [...notifications].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  /** @param {string} id @returns {object|undefined} */
  findById(id) {
    return notifications.find((n) => n.id === id);
  },

  /**
   * @param {{ title: string, message: string, type: string }} data
   * @returns {object}
   */
  create({ title, message, type }) {
    const notification = {
      id: uuidv4(),
      title,
      message,
      type: type || 'info',
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    notifications.unshift(notification);
    return notification;
  },

  /** @param {string} id @returns {object|null} */
  markRead(id) {
    const n = notifications.find((n) => n.id === id);
    if (!n) return null;
    n.isRead = true;
    return n;
  },

  /** @returns {object[]} */
  markAllRead() {
    notifications.forEach((n) => (n.isRead = true));
    return [...notifications];
  },

  /** @param {string} id @returns {boolean} */
  delete(id) {
    const idx = notifications.findIndex((n) => n.id === id);
    if (idx === -1) return false;
    notifications.splice(idx, 1);
    return true;
  },

  /** @returns {void} */
  deleteAll() {
    notifications.length = 0;
  },

  /** @returns {number} */
  unreadCount() {
    return notifications.filter((n) => !n.isRead).length;
  },
};

module.exports = Notification;

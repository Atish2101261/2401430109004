'use strict';

const express = require('express');
const cors = require('cors');
const logger = require('./middleware/logger');

const vehicleRoutes = require('./routes/vehicles');
const maintenanceRoutes = require('./routes/maintenance');
const Maintenance = require('./models/maintenance');

const PORT = process.env.PORT || 3002;

const app = express();

app.use(cors());
app.use(express.json());
app.use(logger); // Connects to the shared logging_middleware folder

// Routes
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/maintenance', maintenanceRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Background Checker Daemon
// Runs periodically to evaluate and flag scheduled tasks that have become overdue
const CHECK_INTERVAL_MS = 30000; // Check every 30 seconds
const checkerId = setInterval(() => {
  console.log(`[Scheduler Daemon] Running periodic maintenance check...`);
  const before = Maintenance.findAll().filter(t => t.status === 'overdue').length;
  Maintenance.checkOverdueTasks();
  const after = Maintenance.findAll().filter(t => t.status === 'overdue').length;
  
  if (after > before) {
    console.warn(`[Scheduler Daemon] Alert: ${after - before} new task(s) became OVERDUE.`);
  }
}, CHECK_INTERVAL_MS);

// Clean exit hook
process.on('SIGTERM', () => {
  clearInterval(checkerId);
});

// 404 handler
app.use((_req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`\n🚗 Vehicle Maintenance Scheduler running`);
  console.log(`   Vehicles API   : http://localhost:${PORT}/api/vehicles`);
  console.log(`   Maintenance API: http://localhost:${PORT}/api/maintenance`);
  console.log(`   Health Check   : http://localhost:${PORT}/health\n`);
  
  // Initial check
  Maintenance.checkOverdueTasks();
});

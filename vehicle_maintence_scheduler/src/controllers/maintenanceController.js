'use strict';

const Maintenance = require('../models/maintenance');
const Vehicle = require('../models/vehicle');

function getAll(req, res) {
  return res.json({ success: true, count: Maintenance.findAll().length, data: Maintenance.findAll() });
}

function getOne(req, res) {
  const task = Maintenance.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Maintenance task not found' });
  }
  return res.json({ success: true, data: task });
}

function getByVehicle(req, res) {
  const tasks = Maintenance.findByVehicleId(req.params.vehicleId);
  return res.json({ success: true, count: tasks.length, data: tasks });
}

function create(req, res) {
  const { vehicleId, taskType, dueDate, dueMileage, cost, technician } = req.body || {};

  if (!vehicleId || !taskType) {
    return res.status(400).json({
      success: false,
      message: 'vehicleId and taskType are required.'
    });
  }

  // Verify vehicle exists
  const vehicle = Vehicle.findById(vehicleId);
  if (!vehicle) {
    return res.status(404).json({
      success: false,
      message: 'Associated vehicle not found.'
    });
  }

  const task = Maintenance.create({ vehicleId, taskType, dueDate, dueMileage, cost, technician });
  return res.status(201).json({ success: true, data: task });
}

function update(req, res) {
  const task = Maintenance.update(req.params.id, req.body);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Maintenance task not found' });
  }
  return res.json({ success: true, data: task });
}

function completeTask(req, res) {
  const task = Maintenance.findById(req.params.id);
  if (!task) {
    return res.status(404).json({ success: false, message: 'Maintenance task not found' });
  }

  const updated = Maintenance.update(req.params.id, { status: 'completed' });
  return res.json({ success: true, message: 'Maintenance task marked as completed.', data: updated });
}

function deleteOne(req, res) {
  const success = Maintenance.delete(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, message: 'Maintenance task not found' });
  }
  return res.json({ success: true, message: 'Maintenance task deleted successfully' });
}

module.exports = { getAll, getOne, getByVehicle, create, update, completeTask, deleteOne };

'use strict';

const Vehicle = require('../models/vehicle');

function getAll(req, res) {
  return res.json({ success: true, count: Vehicle.findAll().length, data: Vehicle.findAll() });
}

function getOne(req, res) {
  const vehicle = Vehicle.findById(req.params.id);
  if (!vehicle) {
    return res.status(404).json({ success: false, message: 'Vehicle not found' });
  }
  return res.json({ success: true, data: vehicle });
}

function create(req, res) {
  const { licensePlate, make, model, year, mileage } = req.body || {};

  if (!licensePlate || !make || !model) {
    return res.status(400).json({
      success: false,
      message: 'licensePlate, make, and model are required.'
    });
  }

  // Check unique license plate
  const existing = Vehicle.findByLicense(licensePlate);
  if (existing) {
    return res.status(400).json({
      success: false,
      message: `Vehicle with license plate ${licensePlate.toUpperCase()} already exists.`
    });
  }

  const vehicle = Vehicle.create({ licensePlate, make, model, year, mileage });
  return res.status(201).json({ success: true, data: vehicle });
}

function update(req, res) {
  const vehicle = Vehicle.update(req.params.id, req.body);
  if (!vehicle) {
    return res.status(404).json({ success: false, message: 'Vehicle not found' });
  }
  return res.json({ success: true, data: vehicle });
}

function deleteOne(req, res) {
  const success = Vehicle.delete(req.params.id);
  if (!success) {
    return res.status(404).json({ success: false, message: 'Vehicle not found' });
  }
  return res.json({ success: true, message: 'Vehicle deleted successfully' });
}

module.exports = { getAll, getOne, create, update, deleteOne };

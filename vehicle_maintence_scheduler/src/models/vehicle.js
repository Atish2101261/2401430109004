'use strict';

const { v4: uuidv4 } = require('uuid');

const vehicles = [];

// Seed with some sample vehicles
const seedVehicles = [
  { licensePlate: 'KA-01-ME-1234', make: 'Toyota', model: 'Innova', year: 2021, mileage: 45000 },
  { licensePlate: 'MH-12-GP-5678', make: 'Hyundai', model: 'Creta', year: 2022, mileage: 28000 },
  { licensePlate: 'DL-3C-AS-9012', make: 'Tata', model: 'Nexon EV', year: 2023, mileage: 15000 }
];

seedVehicles.forEach(v => {
  vehicles.push({
    id: uuidv4(),
    ...v,
    createdAt: new Date().toISOString()
  });
});

const Vehicle = {
  findAll() {
    return [...vehicles];
  },

  findById(id) {
    return vehicles.find(v => v.id === id);
  },

  findByLicense(licensePlate) {
    return vehicles.find(v => v.licensePlate.toUpperCase() === licensePlate.toUpperCase());
  },

  create({ licensePlate, make, model, year, mileage }) {
    const vehicle = {
      id: uuidv4(),
      licensePlate: licensePlate.toUpperCase(),
      make,
      model,
      year: parseInt(year) || new Date().getFullYear(),
      mileage: parseInt(mileage) || 0,
      createdAt: new Date().toISOString()
    };
    vehicles.push(vehicle);
    return vehicle;
  },

  update(id, data) {
    const idx = vehicles.findIndex(v => v.id === id);
    if (idx === -1) return null;

    const updated = {
      ...vehicles[idx],
      ...data,
      // Ensure constraints are maintained if passed
      licensePlate: data.licensePlate ? data.licensePlate.toUpperCase() : vehicles[idx].licensePlate,
      year: data.year ? parseInt(data.year) : vehicles[idx].year,
      mileage: data.mileage ? parseInt(data.mileage) : vehicles[idx].mileage,
      updatedAt: new Date().toISOString()
    };

    vehicles[idx] = updated;
    return updated;
  },

  delete(id) {
    const idx = vehicles.findIndex(v => v.id === id);
    if (idx === -1) return false;
    vehicles.splice(idx, 1);
    return true;
  }
};

module.exports = Vehicle;

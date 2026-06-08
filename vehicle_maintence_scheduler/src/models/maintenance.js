'use strict';

const { v4: uuidv4 } = require('uuid');
const Vehicle = require('./vehicle');

const maintenanceTasks = [];

// Seed sample tasks
setTimeout(() => {
  const allVehicles = Vehicle.findAll();
  if (allVehicles.length >= 2) {
    // Overdue task (past date)
    maintenanceTasks.push({
      id: uuidv4(),
      vehicleId: allVehicles[0].id,
      taskType: 'Oil Change',
      dueDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 10 days ago
      dueMileage: 40000,
      status: 'scheduled', // Will be checked & flagged as overdue
      cost: 1500,
      technician: 'Ramesh Kumar',
      createdAt: new Date().toISOString()
    });

    // Scheduled task (future date)
    maintenanceTasks.push({
      id: uuidv4(),
      vehicleId: allVehicles[1].id,
      taskType: 'Tire Rotation',
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 15 days in future
      dueMileage: 30000,
      status: 'scheduled',
      cost: 800,
      technician: 'Suresh Raina',
      createdAt: new Date().toISOString()
    });
  }
}, 500);

const Maintenance = {
  findAll() {
    this.checkOverdueTasks();
    return [...maintenanceTasks];
  },

  findById(id) {
    this.checkOverdueTasks();
    return maintenanceTasks.find(t => t.id === id);
  },

  findByVehicleId(vehicleId) {
    this.checkOverdueTasks();
    return maintenanceTasks.filter(t => t.vehicleId === vehicleId);
  },

  create({ vehicleId, taskType, dueDate, dueMileage, cost, technician }) {
    const task = {
      id: uuidv4(),
      vehicleId,
      taskType,
      dueDate: dueDate || null,
      dueMileage: dueMileage ? parseInt(dueMileage) : null,
      status: 'scheduled',
      cost: cost ? parseFloat(cost) : 0,
      technician: technician || 'Assignee Pending',
      createdAt: new Date().toISOString()
    };
    maintenanceTasks.push(task);
    this.checkOverdueTasks();
    return task;
  },

  update(id, data) {
    const idx = maintenanceTasks.findIndex(t => t.id === id);
    if (idx === -1) return null;

    const updated = {
      ...maintenanceTasks[idx],
      ...data,
      dueMileage: data.dueMileage ? parseInt(data.dueMileage) : maintenanceTasks[idx].dueMileage,
      cost: data.cost ? parseFloat(data.cost) : maintenanceTasks[idx].cost,
      updatedAt: new Date().toISOString()
    };

    maintenanceTasks[idx] = updated;
    this.checkOverdueTasks();
    return updated;
  },

  delete(id) {
    const idx = maintenanceTasks.findIndex(t => t.id === id);
    if (idx === -1) return false;
    maintenanceTasks.splice(idx, 1);
    return true;
  },

  /**
   * Scans all 'scheduled' tasks and updates status to 'overdue' if:
   * 1. The dueDate is in the past, OR
   * 2. The vehicle's current mileage exceeds the dueMileage
   */
  checkOverdueTasks() {
    const today = new Date().toISOString().split('T')[0];

    maintenanceTasks.forEach(task => {
      if (task.status === 'scheduled') {
        const vehicle = Vehicle.findById(task.vehicleId);
        
        let isOverdue = false;

        // Check date
        if (task.dueDate && task.dueDate < today) {
          isOverdue = true;
        }

        // Check mileage
        if (vehicle && task.dueMileage && vehicle.mileage >= task.dueMileage) {
          isOverdue = true;
        }

        if (isOverdue) {
          task.status = 'overdue';
        }
      }
    });
  }
};

module.exports = Maintenance;

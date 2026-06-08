'use strict';

const { Router } = require('express');
const ctrl = require('../controllers/maintenanceController');

const router = Router();

router.get('/',               ctrl.getAll);
router.post('/',              ctrl.create);
router.get('/vehicle/:vehicleId', ctrl.getByVehicle);
router.get('/:id',            ctrl.getOne);
router.patch('/:id',          ctrl.update);
router.patch('/:id/complete', ctrl.completeTask);
router.delete('/:id',         ctrl.deleteOne);

module.exports = router;

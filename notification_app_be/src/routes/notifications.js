'use strict';

const { Router } = require('express');
const ctrl = require('../controllers/notificationController');

const router = Router();

// Order matters — specific routes before parameterised ones
router.get('/',                   ctrl.getAll);
router.post('/',                  ctrl.create);
router.patch('/read-all',         ctrl.markAllRead);
router.delete('/',                ctrl.deleteAll);
router.get('/:id',                ctrl.getOne);
router.patch('/:id/read',         ctrl.markRead);
router.delete('/:id',             ctrl.deleteOne);

module.exports = router;

'use strict';

const { Router } = require('express');
const ctrl = require('../controllers/vehicleController');

const router = Router();

router.get('/',       ctrl.getAll);
router.post('/',      ctrl.create);
router.get('/:id',    ctrl.getOne);
router.patch('/:id',  ctrl.update);
router.delete('/:id', ctrl.deleteOne);

module.exports = router;

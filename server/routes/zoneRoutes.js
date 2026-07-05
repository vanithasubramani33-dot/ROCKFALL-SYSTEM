const express = require('express');
const router = express.Router();
const { getZones, getZone, createZone, updateZone, deleteZone, getDashboard } = require('../controllers/zoneController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/', getZones);
router.get('/:id', getZone);
router.post('/', authorize('admin'), createZone);
router.put('/:id', authorize('admin', 'operator'), updateZone);
router.delete('/:id', authorize('admin'), deleteZone);

module.exports = router;

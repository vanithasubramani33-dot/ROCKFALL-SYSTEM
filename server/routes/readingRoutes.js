const express = require('express');
const router = express.Router();
const { getReadings, getLatestReadings, createReading, getChartData } = require('../controllers/readingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/latest', getLatestReadings);
router.get('/chart/:sensorId', getChartData);
router.get('/', getReadings);
router.post('/', authorize('admin', 'operator'), createReading);

module.exports = router;

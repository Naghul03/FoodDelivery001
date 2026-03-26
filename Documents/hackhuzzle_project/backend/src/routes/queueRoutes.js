const express = require('express');
const router = express.Router();
const { getTodayQueue, addToQueue, markComplete, getQueueStats } = require('../controllers/queueController');

router.get('/', getTodayQueue);
router.get('/stats', getQueueStats);
router.post('/', addToQueue);
router.put('/:queue_id/complete', markComplete);

module.exports = router;

const express = require('express');
const router = express.Router();
const { getEmergencyInfo } = require('../controllers/emergencyController');

// Public route - no auth needed
router.get('/:qrToken', getEmergencyInfo);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { predictDisease } = require('../controllers/aiController');

router.post('/predict', protect, predictDisease);

module.exports = router;

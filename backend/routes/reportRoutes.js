const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadReport: uploadReportConfig } = require('../config/cloudinary');
const { uploadReport, analyzeReportAI, deleteReport } = require('../controllers/reportController');

router.post('/upload', protect, uploadReportConfig.single('file'), uploadReport);
router.post('/:id/analyze', protect, analyzeReportAI);
router.delete('/:id', protect, deleteReport);

module.exports = router;

const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { uploadProfile } = require('../config/cloudinary');
const {
  getProfile,
  updateProfile,
  updateAvatar,
  getHealthCard,
  getDashboard,
  getMedicalRecords,
  getReports,
  getPrescriptions,
  getAppointments,
} = require('../controllers/patientController');

// All routes require patient authentication
router.use(protect, authorize('patient'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/avatar', uploadProfile.single('avatar'), updateAvatar);
router.get('/health-card', getHealthCard);
router.get('/dashboard', getDashboard);
router.get('/records', getMedicalRecords);
router.get('/reports', getReports);
router.get('/prescriptions', getPrescriptions);
router.get('/appointments', getAppointments);

module.exports = router;

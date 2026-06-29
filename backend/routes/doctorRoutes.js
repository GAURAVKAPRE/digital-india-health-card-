const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboard,
  searchPatient,
  getPatientData,
  addMedicalRecord,
  addPrescription,
  scheduleAppointment,
  updateAppointment,
} = require('../controllers/doctorController');

// All routes require doctor authentication
router.use(protect, authorize('doctor'));

router.get('/profile', getDoctorProfile);
router.put('/profile', updateDoctorProfile);
router.get('/dashboard', getDoctorDashboard);
router.get('/search-patient', searchPatient);
router.get('/patient/:patientId', getPatientData);
router.post('/records', addMedicalRecord);
router.post('/prescriptions', addPrescription);
router.post('/appointments', scheduleAppointment);
router.put('/appointments/:id', updateAppointment);

module.exports = router;

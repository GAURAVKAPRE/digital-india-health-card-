const asyncHandler = require('express-async-handler');
const PatientProfile = require('../models/PatientProfile');
const HealthCard = require('../models/HealthCard');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Report = require('../models/Report');
const User = require('../models/User');

/**
 * @desc    Get patient profile
 * @route   GET /api/patients/profile
 * @access  Private (Patient)
 */
const getProfile = asyncHandler(async (req, res) => {
  const profile = await PatientProfile.findOne({ user: req.user._id }).populate('user', 'name email avatar');
  if (!profile) {
    res.status(404);
    throw new Error('Profile not found');
  }
  res.json({ success: true, data: profile });
});

/**
 * @desc    Update patient profile
 * @route   PUT /api/patients/profile
 * @access  Private (Patient)
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { age, gender, bloodGroup, phone, address, emergencyContact, allergies, chronicDiseases, dateOfBirth } = req.body;

  const profile = await PatientProfile.findOneAndUpdate(
    { user: req.user._id },
    { age, gender, bloodGroup, phone, address, emergencyContact, allergies, chronicDiseases, dateOfBirth },
    { new: true, runValidators: true }
  );

  res.json({ success: true, message: 'Profile updated', data: profile });
});

/**
 * @desc    Update patient avatar
 * @route   PUT /api/patients/avatar
 * @access  Private (Patient)
 */
const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  await PatientProfile.findOneAndUpdate(
    { user: req.user._id },
    { avatar: req.file.path }
  );

  await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path });

  res.json({ success: true, message: 'Avatar updated', data: { avatar: req.file.path } });
});

/**
 * @desc    Get patient health card
 * @route   GET /api/patients/health-card
 * @access  Private (Patient)
 */
const getHealthCard = asyncHandler(async (req, res) => {
  const card = await HealthCard.findOne({ patient: req.user._id });
  if (!card) {
    res.status(404);
    throw new Error('Health card not found');
  }

  const profile = await PatientProfile.findOne({ user: req.user._id });
  const user = await User.findById(req.user._id);

  res.json({
    success: true,
    data: {
      card,
      patient: {
        name: user.name,
        email: user.email,
        bloodGroup: profile?.bloodGroup,
        emergencyContact: profile?.emergencyContact,
        allergies: profile?.allergies,
        avatar: profile?.avatar || user.avatar,
      },
    },
  });
});

/**
 * @desc    Get patient dashboard stats
 * @route   GET /api/patients/dashboard
 * @access  Private (Patient)
 */
const getDashboard = asyncHandler(async (req, res) => {
  const [records, prescriptions, appointments, reports] = await Promise.all([
    MedicalRecord.countDocuments({ patient: req.user._id }),
    Prescription.countDocuments({ patient: req.user._id, isActive: true }),
    Appointment.find({ patient: req.user._id, status: 'Scheduled' })
      .populate('doctor', 'name')
      .sort({ appointmentDate: 1 })
      .limit(5),
    Report.countDocuments({ patient: req.user._id }),
  ]);

  const recentRecords = await MedicalRecord.find({ patient: req.user._id })
    .populate('doctor', 'name')
    .sort({ visitDate: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      stats: { records, activePrescriptions: prescriptions, reports, upcomingAppointments: appointments.length },
      upcomingAppointments: appointments,
      recentRecords,
    },
  });
});

/**
 * @desc    Get all patient medical records
 * @route   GET /api/patients/records
 * @access  Private (Patient)
 */
const getMedicalRecords = asyncHandler(async (req, res) => {
  const records = await MedicalRecord.find({ patient: req.user._id })
    .populate('doctor', 'name')
    .sort({ visitDate: -1 });

  res.json({ success: true, data: records });
});

/**
 * @desc    Get all patient reports
 * @route   GET /api/patients/reports
 * @access  Private (Patient)
 */
const getReports = asyncHandler(async (req, res) => {
  const reports = await Report.find({ patient: req.user._id })
    .populate('uploadedBy', 'name role')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: reports });
});

/**
 * @desc    Get all patient prescriptions
 * @route   GET /api/patients/prescriptions
 * @access  Private (Patient)
 */
const getPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find({ patient: req.user._id })
    .populate('doctor', 'name')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: prescriptions });
});

/**
 * @desc    Get all patient appointments
 * @route   GET /api/patients/appointments
 * @access  Private (Patient)
 */
const getAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({ patient: req.user._id })
    .populate('doctor', 'name')
    .sort({ appointmentDate: -1 });

  res.json({ success: true, data: appointments });
});

module.exports = {
  getProfile,
  updateProfile,
  updateAvatar,
  getHealthCard,
  getDashboard,
  getMedicalRecords,
  getReports,
  getPrescriptions,
  getAppointments,
};

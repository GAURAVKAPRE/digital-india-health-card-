const asyncHandler = require('express-async-handler');
const DoctorProfile = require('../models/DoctorProfile');
const PatientProfile = require('../models/PatientProfile');
const HealthCard = require('../models/HealthCard');
const MedicalRecord = require('../models/MedicalRecord');
const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Report = require('../models/Report');
const Reminder = require('../models/Reminder');
const User = require('../models/User');

/**
 * @desc    Get doctor profile
 * @route   GET /api/doctors/profile
 * @access  Private (Doctor)
 */
const getDoctorProfile = asyncHandler(async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id }).populate('user', 'name email');
  res.json({ success: true, data: profile });
});

/**
 * @desc    Update doctor profile
 * @route   PUT /api/doctors/profile
 * @access  Private (Doctor)
 */
const updateDoctorProfile = asyncHandler(async (req, res) => {
  const { specialization, hospital, experience, phone, qualifications } = req.body;
  const profile = await DoctorProfile.findOneAndUpdate(
    { user: req.user._id },
    { specialization, hospital, experience, phone, qualifications },
    { new: true }
  );
  res.json({ success: true, message: 'Profile updated', data: profile });
});

/**
 * @desc    Doctor dashboard stats
 * @route   GET /api/doctors/dashboard
 * @access  Private (Doctor)
 */
const getDoctorDashboard = asyncHandler(async (req, res) => {
  const [totalPatients, totalRecords, upcomingAppointments, recentRecords] = await Promise.all([
    MedicalRecord.distinct('patient', { doctor: req.user._id }),
    MedicalRecord.countDocuments({ doctor: req.user._id }),
    Appointment.find({ doctor: req.user._id, status: 'Scheduled' })
      .populate('patient', 'name')
      .sort({ appointmentDate: 1 })
      .limit(5),
    MedicalRecord.find({ doctor: req.user._id })
      .populate('patient', 'name')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  res.json({
    success: true,
    data: {
      stats: {
        totalPatients: totalPatients.length,
        totalRecords,
        upcomingAppointments: upcomingAppointments.length,
      },
      upcomingAppointments,
      recentRecords,
    },
  });
});

/**
 * @desc    Search patient by health card ID
 * @route   GET /api/doctors/search-patient?cardNumber=EHC-xxx
 * @access  Private (Doctor)
 */
const searchPatient = asyncHandler(async (req, res) => {
  const { cardNumber, qrToken } = req.query;

  let healthCard;
  if (cardNumber) {
    healthCard = await HealthCard.findOne({ cardNumber }).populate('patient', 'name email');
  } else if (qrToken) {
    healthCard = await HealthCard.findOne({ qrToken }).populate('patient', 'name email');
  } else {
    res.status(400);
    throw new Error('Provide cardNumber or qrToken');
  }

  if (!healthCard) {
    res.status(404);
    throw new Error('Patient not found');
  }

  const profile = await PatientProfile.findOne({ user: healthCard.patient._id });

  res.json({
    success: true,
    data: {
      healthCard,
      patient: healthCard.patient,
      profile,
    },
  });
});

/**
 * @desc    Get full patient data (for authenticated doctor)
 * @route   GET /api/doctors/patient/:patientId
 * @access  Private (Doctor)
 */
const getPatientData = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  const [user, profile, healthCard, records, prescriptions, appointments, reports] = await Promise.all([
    User.findById(patientId).select('-password'),
    PatientProfile.findOne({ user: patientId }),
    HealthCard.findOne({ patient: patientId }),
    MedicalRecord.find({ patient: patientId }).populate('doctor', 'name').sort({ visitDate: -1 }),
    Prescription.find({ patient: patientId }).populate('doctor', 'name').sort({ createdAt: -1 }),
    Appointment.find({ patient: patientId }).populate('doctor', 'name').sort({ appointmentDate: -1 }),
    Report.find({ patient: patientId }).sort({ createdAt: -1 }),
  ]);

  if (!user) {
    res.status(404);
    throw new Error('Patient not found');
  }

  res.json({
    success: true,
    data: { user, profile, healthCard, records, prescriptions, appointments, reports },
  });
});

/**
 * @desc    Add medical record for patient
 * @route   POST /api/doctors/records
 * @access  Private (Doctor)
 */
const addMedicalRecord = asyncHandler(async (req, res) => {
  const {
    patientId, diseases, allergies, chronicConditions,
    diagnosis, treatment, doctorNotes, symptoms, vitalSigns, followUpDate,
  } = req.body;

  const record = await MedicalRecord.create({
    patient: patientId,
    doctor: req.user._id,
    diseases, allergies, chronicConditions,
    diagnosis, treatment, doctorNotes, symptoms, vitalSigns, followUpDate,
    visitDate: new Date(),
  });

  res.status(201).json({ success: true, message: 'Medical record added', data: record });
});

/**
 * @desc    Add prescription for patient
 * @route   POST /api/doctors/prescriptions
 * @access  Private (Doctor)
 */
const addPrescription = asyncHandler(async (req, res) => {
  const { patientId, medicines, notes, validUntil } = req.body;

  const prescription = await Prescription.create({
    patient: patientId,
    doctor: req.user._id,
    medicines,
    notes,
    validUntil,
  });

  // Create medication reminders for each medicine
  const patientUser = await User.findById(patientId).select('email name');
  if (patientUser) {
    for (const med of medicines) {
      if (med.reminderTimes && med.reminderTimes.length > 0) {
        for (const time of med.reminderTimes) {
          await Reminder.create({
            patient: patientId,
            prescription: prescription._id,
            type: 'medication',
            title: med.name,
            message: `${med.dosage} - ${med.instructions || ''}`,
            scheduledTime: time,
            isActive: true,
            email: patientUser.email,
          });
        }
      }
    }
  }

  res.status(201).json({ success: true, message: 'Prescription added', data: prescription });
});

/**
 * @desc    Schedule appointment
 * @route   POST /api/doctors/appointments
 * @access  Private (Doctor)
 */
const scheduleAppointment = asyncHandler(async (req, res) => {
  const { patientId, appointmentDate, timeSlot, reason, location, isFollowUp, relatedRecord } = req.body;

  const appointment = await Appointment.create({
    patient: patientId,
    doctor: req.user._id,
    appointmentDate,
    timeSlot,
    reason,
    location,
    isFollowUp,
    relatedRecord,
  });

  res.status(201).json({ success: true, message: 'Appointment scheduled', data: appointment });
});

/**
 * @desc    Update appointment status
 * @route   PUT /api/doctors/appointments/:id
 * @access  Private (Doctor)
 */
const updateAppointment = asyncHandler(async (req, res) => {
  const { status, notes } = req.body;

  const appointment = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status, notes },
    { new: true }
  );

  res.json({ success: true, message: 'Appointment updated', data: appointment });
});

module.exports = {
  getDoctorProfile,
  updateDoctorProfile,
  getDoctorDashboard,
  searchPatient,
  getPatientData,
  addMedicalRecord,
  addPrescription,
  scheduleAppointment,
  updateAppointment,
};

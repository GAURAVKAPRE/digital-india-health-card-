const asyncHandler = require('express-async-handler');
const HealthCard = require('../models/HealthCard');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/User');

/**
 * @desc    Public emergency view after QR scan - shows limited info
 * @route   GET /api/emergency/:qrToken
 * @access  Public
 */
const getEmergencyInfo = asyncHandler(async (req, res) => {
  const { qrToken } = req.params;

  const healthCard = await HealthCard.findOne({ qrToken, isActive: true });
  if (!healthCard) {
    res.status(404);
    throw new Error('Invalid or expired health card QR code');
  }

  const user = await User.findById(healthCard.patient).select('name');
  const profile = await PatientProfile.findOne({ user: healthCard.patient });

  // Public view - limited data only
  res.json({
    success: true,
    data: {
      patientName: user?.name,
      cardNumber: healthCard.cardNumber,
      bloodGroup: profile?.bloodGroup,
      allergies: profile?.allergies,
      chronicDiseases: profile?.chronicDiseases,
      emergencyContact: profile?.emergencyContact,
      note: 'For full medical records, doctors must log in with their credentials.',
    },
  });
});

module.exports = { getEmergencyInfo };

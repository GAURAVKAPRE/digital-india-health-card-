const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const PatientProfile = require('../models/PatientProfile');
const DoctorProfile = require('../models/DoctorProfile');
const HealthCard = require('../models/HealthCard');
const generateToken = require('../utils/generateToken');
const generateCardNumber = require('../utils/generateCardNumber');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

/**
 * Build the standard user payload returned on login / register / getMe
 */
const buildUserPayload = (user, token = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar || '',
  isActive: user.isActive,
  ...(token && { token }),
});

/**
 * @desc    Register a new patient
 * @route   POST /api/auth/register/patient
 * @access  Public
 */
const registerPatient = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const user = await User.create({ name, email, password, role: 'patient' });

  // Create empty patient profile
  await PatientProfile.create({ user: user._id });

  // Generate health card with QR code
  const cardNumber = generateCardNumber();
  const qrToken = uuidv4();
  const qrUrl = `${process.env.FRONTEND_URL}/emergency/${qrToken}`;
  const qrCode = await QRCode.toDataURL(qrUrl);

  await HealthCard.create({ patient: user._id, cardNumber, qrCode, qrToken });

  res.status(201).json({
    success: true,
    message: 'Patient registered successfully',
    data: buildUserPayload(user, generateToken(user._id)),
  });
});

/**
 * @desc    Register a new doctor
 * @route   POST /api/auth/register/doctor
 * @access  Public
 */
const registerDoctor = asyncHandler(async (req, res) => {
  const { name, email, password, specialization, licenseNumber, hospital } = req.body;

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(400);
    throw new Error('User already exists with this email');
  }

  const licenseExists = await DoctorProfile.findOne({ licenseNumber });
  if (licenseExists) {
    res.status(400);
    throw new Error('License number already registered');
  }

  const user = await User.create({ name, email, password, role: 'doctor' });

  await DoctorProfile.create({ user: user._id, specialization, licenseNumber, hospital });

  res.status(201).json({
    success: true,
    message: 'Doctor registered successfully',
    data: buildUserPayload(user, generateToken(user._id)),
  });
});

/**
 * @desc    Login user (patient or doctor)
 * @route   POST /api/auth/login
 * @access  Public
 */
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account is deactivated. Please contact support.');
  }

  res.json({
    success: true,
    message: 'Login successful',
    data: buildUserPayload(user, generateToken(user._id)),
  });
});

/**
 * @desc    Get current logged-in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  // req.user is already populated by protect middleware (no password)
  // Re-fetch to get the latest data
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  res.json({
    success: true,
    // No token in /me — frontend keeps the existing token
    data: buildUserPayload(user),
  });
});

module.exports = { registerPatient, registerDoctor, loginUser, getMe };

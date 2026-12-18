const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { sendOtpEmail } = require('../utils/mailer');

function signToken(userId) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not defined');
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    throw new HttpError(400, 'Name, email and password are required');
  }

  const normalizedEmail = String(email).toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail }).select('+otpCode +otpExpires +password');
  if (existing && existing.isVerified) {
    throw new HttpError(409, 'Email already registered. Please sign in instead.');
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 min

  let user;
  if (existing && !existing.isVerified) {
    existing.name = name;
    existing.password = password;
    existing.otpCode = otpHash;
    existing.otpExpires = otpExpires;
    await existing.save();
    user = existing;
  } else {
    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      otpCode: otpHash,
      otpExpires,
      isVerified: false,
    });
  }

  // Send OTP to email
  let mailSent = false;
  try {
    const result = await sendOtpEmail({ to: user.email, name: user.name, otp });
    mailSent = !!result.sent;
  } catch (err) {
    console.error('OTP email send failed:', err.message);
  }

  const payload = {
    message: mailSent
      ? 'OTP sent to your email. Please verify to complete sign up.'
      : 'Account created, but email could not be sent. Configure SMTP in server/.env (or use the demo OTP shown).',
    email: user.email,
    requiresVerification: true,
    emailSent: mailSent,
  };
  // Always include devOtp in non-production so local testing works even without SMTP.
  if (process.env.NODE_ENV !== 'production') payload.devOtp = otp;

  res.status(201).json(payload);
});

exports.verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) throw new HttpError(400, 'Email and OTP are required');

  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+otpCode +otpExpires');
  if (!user) throw new HttpError(404, 'Account not found');
  if (user.isVerified) {
    const token = signToken(user._id);
    return res.json({ token, user: user.toSafeObject(), message: 'Account already verified.' });
  }
  if (!user.otpCode || !user.otpExpires) throw new HttpError(400, 'No OTP found. Please request a new one.');
  if (user.otpExpires < new Date()) throw new HttpError(400, 'OTP expired. Please request a new one.');

  const ok = user.otpCode === hashOtp(String(otp).trim());
  if (!ok) throw new HttpError(400, 'Invalid OTP');

  user.isVerified = true;
  user.otpCode = undefined;
  user.otpExpires = undefined;
  await user.save();

  const token = signToken(user._id);
  res.json({ token, user: user.toSafeObject(), message: 'Email verified successfully.' });
});

exports.resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new HttpError(400, 'Email is required');
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+otpCode +otpExpires');
  if (!user) throw new HttpError(404, 'Account not found');
  if (user.isVerified) throw new HttpError(400, 'Account is already verified. Please sign in.');

  const otp = generateOtp();
  user.otpCode = hashOtp(otp);
  user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  let mailSent = false;
  try {
    const result = await sendOtpEmail({ to: user.email, name: user.name, otp });
    mailSent = !!result.sent;
  } catch (err) {
    console.error('OTP email send failed:', err.message);
  }

  const payload = {
    message: mailSent ? 'A new OTP was sent to your email.' : 'Could not send email. Configure SMTP in server/.env (or use demo OTP shown).',
    email: user.email,
    emailSent: mailSent,
  };
  if (process.env.NODE_ENV !== 'production') payload.devOtp = otp;
  res.json(payload);
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user) throw new HttpError(401, 'Invalid email or password');
  const ok = await user.comparePassword(password);
  if (!ok) throw new HttpError(401, 'Invalid email or password');
  if (!user.isVerified) {
    throw new HttpError(403, 'Please verify your email with the OTP before signing in.');
  }
  const token = signToken(user._id);
  res.json({ token, user: user.toSafeObject() });
});

exports.me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

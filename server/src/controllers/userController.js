const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { isCloudinaryConfigured, uploadImageBuffer } = require('../utils/cloudinary');

exports.getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

exports.updateMe = asyncHandler(async (req, res) => {
  const allowed = ['name', 'bio', 'skills', 'availability', 'interests', 'location'];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (updates.skills && !Array.isArray(updates.skills)) {
    throw new HttpError(400, 'Skills must be an array of strings');
  }
  if (updates.skills) {
    updates.skills = updates.skills.filter(Boolean).map((s) => String(s).trim()).slice(0, 20);
  }
  if (updates.interests && Array.isArray(updates.interests)) {
    updates.interests = updates.interests.filter(Boolean).map((s) => String(s).trim()).slice(0, 20);
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });
  res.json({ user: user.toSafeObject() });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { skill, availability, q, page = 1, limit = 12 } = req.query;
  const filter = { _id: { $ne: req.user._id } };

  if (skill) {
    filter.skills = { $regex: new RegExp(String(skill).trim(), 'i') };
  }
  if (availability) {
    const allowed = ['available', 'busy', 'open-to-collab'];
    if (!allowed.includes(availability)) throw new HttpError(400, 'Invalid availability filter');
    filter.availability = availability;
  }
  if (q) {
    const rx = new RegExp(String(q).trim(), 'i');
    filter.$or = [{ name: rx }, { bio: rx }, { skills: rx }, { location: rx }];
  }

  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 12, 1), 50);
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(safeLimit),
    User.countDocuments(filter),
  ]);

  res.json({
    users,
    pagination: { page: safePage, limit: safeLimit, total, pages: Math.ceil(total / safeLimit) },
  });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user });
});

exports.uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, 'No image file uploaded');

  let avatarUrl;
  if (isCloudinaryConfigured() && req.file.buffer) {
    const result = await uploadImageBuffer(req.file.buffer, {
      folder: 'connectdesk/avatars',
      publicId: `user-${req.user._id}`,
    });
    avatarUrl = result.secure_url;
  } else {
    if (!req.file.filename) throw new HttpError(500, 'Upload failed');
    avatarUrl = `/uploads/avatars/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user._id, { avatarUrl }, { new: true, runValidators: true });
  res.json({ user: user.toSafeObject(), avatarUrl });
});

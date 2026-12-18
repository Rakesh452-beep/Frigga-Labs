const Connection = require('../models/Connection');
const User = require('../models/User');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { sendConnectionAcceptedEmail } = require('../utils/mailer');

exports.sendRequest = asyncHandler(async (req, res) => {
  const { recipientId, note } = req.body;
  if (!recipientId) throw new HttpError(400, 'recipientId is required');
  if (String(recipientId) === String(req.user._id)) {
    throw new HttpError(400, 'You cannot connect with yourself');
  }
  const recipient = await User.findById(recipientId);
  if (!recipient) throw new HttpError(404, 'Recipient not found');

  // Check for existing connection in either direction
  const existing = await Connection.findOne({
    $or: [
      { requester: req.user._id, recipient: recipientId },
      { requester: recipientId, recipient: req.user._id },
    ],
  });
  if (existing) {
    throw new HttpError(409, `Connection already ${existing.status}`);
  }

  const connection = await Connection.create({
    requester: req.user._id,
    recipient: recipientId,
    note: note ? String(note).trim().slice(0, 300) : '',
  });

  const populated = await connection.populate(['requester', 'recipient'], 'name email skills availability bio location');
  res.status(201).json({ connection: populated });
});

exports.listMine = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  };
  if (status) {
    const allowed = ['pending', 'accepted', 'rejected'];
    if (!allowed.includes(status)) throw new HttpError(400, 'Invalid status filter');
    filter.status = status;
  }
  const connections = await Connection.find(filter)
    .populate('requester', 'name email skills availability bio location')
    .populate('recipient', 'name email skills availability bio location')
    .sort({ updatedAt: -1 });
  res.json({ connections });
});

exports.respond = asyncHandler(async (req, res) => {
  const { status } = req.body; // accepted | rejected
  if (!['accepted', 'rejected'].includes(status)) {
    throw new HttpError(400, 'Status must be accepted or rejected');
  }
  const connection = await Connection.findById(req.params.id);
  if (!connection) throw new HttpError(404, 'Connection request not found');
  if (String(connection.recipient) !== String(req.user._id)) {
    throw new HttpError(403, 'Only the recipient can respond to this request');
  }
  if (connection.status !== 'pending') {
    throw new HttpError(400, `Request is already ${connection.status}`);
  }
  connection.status = status;
  await connection.save();
  const populated = await connection.populate(['requester', 'recipient'], 'name email skills availability bio location');

  // Notify both users by email when a connection is accepted (non-blocking).
  if (status === 'accepted') {
    const requester = populated.requester;
    const recipient = populated.recipient;
    const jobs = [];
    if (requester?.email) {
      jobs.push(
        sendConnectionAcceptedEmail({
          to: requester.email,
          name: requester.name,
          otherName: recipient?.name,
        }).catch((err) => console.error('Connection email (requester) failed:', err.message))
      );
    }
    if (recipient?.email) {
      jobs.push(
        sendConnectionAcceptedEmail({
          to: recipient.email,
          name: recipient.name,
          otherName: requester?.name,
        }).catch((err) => console.error('Connection email (recipient) failed:', err.message))
      );
    }
    if (jobs.length) await Promise.allSettled(jobs);
  }

  res.json({ connection: populated });
});

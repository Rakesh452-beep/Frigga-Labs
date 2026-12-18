const Connection = require('../models/Connection');
const Message = require('../models/Message');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

async function assertMember(connectionId, userId) {
  const connection = await Connection.findById(connectionId);
  if (!connection) throw new HttpError(404, 'Connection not found');
  const isMember =
    String(connection.requester) === String(userId) ||
    String(connection.recipient) === String(userId);
  if (!isMember) throw new HttpError(403, 'Not allowed');
  if (connection.status !== 'accepted') {
    throw new HttpError(400, 'Messages are available only for accepted connections');
  }
  return connection;
}

exports.listMessages = asyncHandler(async (req, res) => {
  await assertMember(req.params.connectionId, req.user._id);
  const messages = await Message.find({ connection: req.params.connectionId })
    .populate('sender', 'name email')
    .sort({ createdAt: 1 })
    .limit(200);
  res.json({ messages });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !String(text).trim()) throw new HttpError(400, 'Message text is required');
  await assertMember(req.params.connectionId, req.user._id);
  const message = await Message.create({
    connection: req.params.connectionId,
    sender: req.user._id,
    text: String(text).trim(),
  });
  const populated = await message.populate('sender', 'name email');
  res.status(201).json({ message: populated });
});

function errorHandler(err, _req, res, _next) {
  // Multer errors
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ message: 'Image is too large. Max size is 2MB.' });
  }
  if (err && err.message === 'Only image files are allowed') {
    return res.status(400).json({ message: err.message });
  }
  // Mongoose duplicate key
  if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(409).json({ message: `${field} already exists` });
  }
  // Mongoose validation
  if (err && err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ message: 'Validation failed', details });
  }
  // Mongoose bad ObjectId
  if (err && err.name === 'CastError') {
    return res.status(400).json({ message: `Invalid ${err.path}` });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  const payload = { message };
  if (err.details) payload.details = err.details;
  if (process.env.NODE_ENV !== 'production' && status === 500) {
    console.error(err);
  }
  return res.status(status).json(payload);
}

module.exports = errorHandler;

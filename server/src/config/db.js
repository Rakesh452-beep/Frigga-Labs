const mongoose = require('mongoose');

let memoryServer;

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  mongoose.set('strictQuery', true);

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log(`MongoDB connected: ${mongoose.connection.host}`);
    return;
  } catch (err) {
    // In-memory fallback is OPT-IN only (set USE_MEMORY_DB=true).
    // This prevents silently losing data when Atlas is misconfigured.
    const allowMemory = process.env.USE_MEMORY_DB === 'true';
    if (!allowMemory) {
      throw new Error(`MongoDB connection failed: ${err.message}. Fix MONGO_URI / Atlas IP whitelist, or set USE_MEMORY_DB=true for demo mode.`);
    }
    console.warn(`MongoDB not available (${err.message}). Starting in-memory MongoDB for demo...`);
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    const memUri = memoryServer.getUri('connectdesk');
    await mongoose.connect(memUri);
    console.log('Connected to in-memory MongoDB (demo mode). Data resets when server stops.');
  }
}

async function stopDB() {
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
}

module.exports = connectDB;
module.exports.stopDB = stopDB;

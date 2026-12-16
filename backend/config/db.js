const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB Atlas (via MONGO_URI) or an in-memory MongoDB server
 * when USE_IN_MEMORY_DB=true for isolated offline testing.
 */
const connectDB = async () => {
  const useMemory = process.env.USE_IN_MEMORY_DB === 'true';
  let uri = process.env.MONGO_URI;

  if (useMemory) {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
  }

  if (!uri) {
    throw new Error(
      'MONGO_URI is not defined. Please configure MONGO_URI in backend/.env (or set USE_IN_MEMORY_DB=true for local testing).'
    );
  }

  const conn = await mongoose.connect(uri);
  if (process.env.NODE_ENV !== 'test') {
    console.log(
      `MongoDB Connected: ${useMemory ? 'In-Memory MongoDB (test/demo)' : conn.connection.host}`
    );
  }
  return conn;
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };

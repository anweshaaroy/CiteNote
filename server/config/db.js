const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas using MONGO_URI.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    family: 4,
  });

  console.log('MongoDB Atlas connected');
}

module.exports = connectDB;

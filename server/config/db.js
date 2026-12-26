import mongoose from 'mongoose';

/**
 * Connects to MongoDB. The error is re-thrown so server.js can stop cleanly
 * when the database is unavailable.
 */
export const connectDB = async (uri, { quiet = false } = {}) => {
  try {
    const connection = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });

    if (!quiet) {
      console.log(
        `MongoDB connected: ${connection.connection.host}/${connection.connection.name}`,
      );
    }

    return connection;
  } catch (error) {
    console.error('MongoDB connection failed.');
    console.error('Check that MongoDB is running and that MONGO_URI in server/.env is correct.');

    if (uri.startsWith('mongodb+srv://')) {
      console.error('For Atlas, also confirm your cluster allows this IP address and the password is correct.');
    }

    throw error;
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
};

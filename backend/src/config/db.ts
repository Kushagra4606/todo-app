import mongoose from 'mongoose';

/**
 * Connects to MongoDB using the provided connection string.
 * Exits the process on failure since the API is useless without a DB.
 */
export const connectDB = async (uri: string): Promise<void> => {
  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection failed:', err);
    process.exit(1);
  }
};

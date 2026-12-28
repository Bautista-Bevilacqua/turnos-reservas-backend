import mongoose from 'mongoose';
import { env } from './env.config.js';

export const connectDB = async () => {
  await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
  console.log('Conectado a MongoDB');
};

export const disconnectDB = () => mongoose.disconnect();

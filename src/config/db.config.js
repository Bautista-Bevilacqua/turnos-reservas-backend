import mongoose from 'mongoose';
import { env } from './env.config.js';

// Tiempo máximo de espera para encontrar el servidor de MongoDB (más corto en las pruebas)
const serverSelectionTimeoutMS = env.NODE_ENV === 'test' ? 1000 : 10000;

export const connectDB = async () => {
  await mongoose.connect(env.MONGO_URI, { serverSelectionTimeoutMS });
  console.log('Conectado a MongoDB');
};

export const disconnectDB = () => mongoose.disconnect();

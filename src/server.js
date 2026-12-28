import { createServer } from 'node:http';
import { env } from './config/env.config.js';
import { connectDB } from './config/db.config.js';
import { initSocket } from './config/socket.config.js';
import app from './app.js';

const httpServer = createServer(app);
initSocket(httpServer);

httpServer.on('error', (error) => {
  console.error('No se pudo iniciar el servidor:', error.message);
  process.exit(1);
});

try {
  await connectDB();
} catch (error) {
  console.error('No se pudo conectar a MongoDB:', error.message);
  process.exit(1);
}

httpServer.listen(env.PORT, () => {
  console.log(`${env.APP_NAME} escuchando en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});

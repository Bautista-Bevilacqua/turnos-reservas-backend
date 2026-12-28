import express from 'express';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import bookingsRouter from './routes/bookings.router.js';
import servicesRouter from './routes/services.router.js';

const app = express();

app.use(express.json());

app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

import { join } from 'node:path';
import express from 'express';
import { engine } from 'express-handlebars';
import { env } from './config/env.config.js';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware.js';
import bookingsRouter from './routes/bookings.router.js';
import servicesRouter from './routes/services.router.js';
import viewsRouter from './routes/views.router.js';

const STATUS_LABELS = { pending: 'Pendiente', confirmed: 'Confirmada', cancelled: 'Cancelada' };

const app = express();

app.engine('handlebars', engine({ helpers: { statusLabel: (status) => STATUS_LABELS[status] } }));
app.set('view engine', 'handlebars');
app.set('views', join(import.meta.dirname, 'views'));
app.locals.appName = env.APP_NAME; // disponible en todas las vistas

app.use(express.json());
app.use(express.static(join(import.meta.dirname, 'public')));

app.use('/api/services', servicesRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/', viewsRouter);
app.use('/views', viewsRouter); // mismas vistas en /views/services y /views/bookings

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

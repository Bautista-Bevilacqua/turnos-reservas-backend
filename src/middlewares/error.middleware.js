import { AppError, notFoundError } from '../utils/app-error.js';

// Se ejecuta cuando ninguna ruta respondió
export const notFoundHandler = (req, res, next) => {
  next(notFoundError(`La ruta ${req.method} ${req.path} no existe`));
};

// Convierte cualquier error en { status, message, details }
const normalizeError = (err) => {
  if (err instanceof AppError) {
    return { status: err.status, message: err.message, details: err.details };
  }
  if (err.type === 'entity.parse.failed') {
    return { status: 400, message: 'El body no es un JSON válido' };
  }
  // Otros errores del cliente detectados por Express (URL mal formada, body muy grande, etc.)
  if (err.status >= 400 && err.status < 500) {
    return { status: err.status, message: 'La solicitud no es válida' };
  }
  return { status: 500, message: 'Ocurrió un error inesperado en el servidor' };
};

// Express reconoce el middleware de errores por sus 4 parámetros
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);

  const { status, message, details } = normalizeError(err);

  // El detalle de un error inesperado queda en la consola, nunca en la respuesta
  if (status >= 500) console.error(err);

  // La API responde siempre en JSON; las vistas muestran una página de error
  if (!req.originalUrl.startsWith('/api')) {
    return res.status(status).render('error', { title: `Error ${status}`, status, message, errors: details });
  }

  res.status(status).json({
    status: 'error',
    message,
    ...(details && { errors: details })
  });
};

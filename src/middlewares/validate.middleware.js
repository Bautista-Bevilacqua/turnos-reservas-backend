import { AppError } from '../utils/app-error.js';

// Recibe los esquemas de Zod para params, query y/o body: validate({ params, body }).
// Los datos ya validados quedan en res.locals.validated, porque en Express 5
// req.query es de solo lectura.
export const validate = (schemas) => (req, res, next) => {
  const validated = {};
  const errors = [];

  for (const [source, schema] of Object.entries(schemas)) {
    // Si el request no trae body, req.body es undefined
    const result = schema.safeParse(req[source] ?? {});

    if (result.success) {
      validated[source] = result.data;
    } else {
      for (const issue of result.error.issues) {
        errors.push({ field: issue.path.join('.') || source, message: issue.message });
      }
    }
  }

  if (errors.length > 0) {
    return next(new AppError('Los datos enviados no son válidos', 400, errors));
  }

  res.locals.validated = validated;
  next();
};

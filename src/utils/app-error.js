// Error de la aplicación con un código HTTP asociado.
// Lo lanzan los services y lo responde el middleware central de errores.
export class AppError extends Error {
  constructor(message, status = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }
}

export const notFoundError = (message) => new AppError(message, 404);

export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'AppError';
  }

  static unauthorized(message = 'Non authentifié.'): AppError {
    return new AppError(401, message);
  }

  static forbidden(message = 'Forbidden'): AppError {
    return new AppError(403, message);
  }

  static notFound(message = 'Ressource introuvable.'): AppError {
    return new AppError(404, message);
  }

  static validation(errors: Record<string, string[]>, message = 'Données invalides.'): AppError {
    return new AppError(422, message, errors);
  }
}

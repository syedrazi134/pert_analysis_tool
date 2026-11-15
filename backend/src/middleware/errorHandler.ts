import { NextFunction, Request, Response } from 'express';

/**
 * Global error-handling middleware.
 * Must be registered AFTER all routes (app.use(errorHandler)).
 */
const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error(`[Error] ${err.message}`);

  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

export default errorHandler;

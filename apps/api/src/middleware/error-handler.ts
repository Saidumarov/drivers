import type { ErrorRequestHandler, RequestHandler } from 'express';

// API request 404
export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: { message: 'Route not found.' } });
};

// Server error 500
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: { message: 'Something went wrong.' } });
};

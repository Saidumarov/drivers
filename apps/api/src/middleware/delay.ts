import type { RequestHandler } from 'express';

// Wait before each request (for the loading state)
export function delay(ms: number): RequestHandler {
  return (_req, _res, next) => {
    setTimeout(next, ms);
  };
}

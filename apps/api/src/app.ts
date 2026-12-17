import express from 'express';
import { createDriversRouter } from './drivers/drivers.routes.js';
import { delay } from './middleware/delay.js';
import { errorHandler, notFound } from './middleware/error-handler.js';
import type { Driver } from './drivers/types.js';

export function createApp(drivers: Driver[], delayMs = 0) {
  const app = express();

  if (delayMs > 0) {
    app.use('/api', delay(delayMs));
  }

  app.use('/api/drivers', createDriversRouter(drivers));

  app.use('/api', notFound);
  app.use(errorHandler);

  return app;
}

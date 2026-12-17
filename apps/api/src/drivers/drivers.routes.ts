import { Router } from 'express';
import { countByStatus, filterByStatus, searchDrivers, sortDrivers } from './query.js';
import { SORT_FIELDS, STATUSES, type Driver, type SortField } from './types.js';

// Read a query param, or use the default
function getParam(value: unknown, defaultValue: string): string {
  return typeof value === 'string' && value !== '' ? value : defaultValue;
}

export function createDriversRouter(drivers: Driver[]) {
  const router = Router();

  // GET /api/drivers
  router.get('/', (req, res) => {
    const search = getParam(req.query.search, '');
    const status = getParam(req.query.status, 'all');
    const sort = getParam(req.query.sort, 'name');
    const order = getParam(req.query.order, 'asc');

    // Invalid params -> 400
    if (status !== 'all' && status !== 'unknown' && !STATUSES.includes(status)) {
      res.status(400).json({ error: { message: `Invalid status "${status}".` } });
      return;
    }
    if (!SORT_FIELDS.includes(sort)) {
      res.status(400).json({ error: { message: `Invalid sort field "${sort}".` } });
      return;
    }
    if (order !== 'asc' && order !== 'desc') {
      res.status(400).json({ error: { message: 'Order must be "asc" or "desc".' } });
      return;
    }

    // search -> filter -> sort
    const found = searchDrivers(drivers, search);
    const filtered = filterByStatus(found, status);
    const sorted = sortDrivers(filtered, sort as SortField, order);

    res.json({
      data: sorted,
      meta: {
        total: drivers.length, // all drivers
        count: sorted.length, // drivers in this result
        statusCounts: countByStatus(found),
      },
    });
  });

  // GET /api/drivers/:id
  router.get('/:id', (req, res) => {
    const driver = drivers.find((d) => d.id === req.params.id);
    if (!driver) {
      res.status(404).json({ error: { message: `Driver "${req.params.id}" not found.` } });
      return;
    }
    res.json({ data: driver });
  });

  return router;
}

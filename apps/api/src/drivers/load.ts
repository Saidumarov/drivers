import rawDrivers from '../data/drivers.json' with { type: 'json' };
import { normalizeDrivers } from './normalize.js';
import type { Driver, RawDriver } from './types.js';

// Load and clean the data once, on server start
export function loadDrivers(): Driver[] {
  const today = new Date().toISOString().slice(0, 10); // "2026-12-17"
  return normalizeDrivers(rawDrivers as RawDriver[], today);
}

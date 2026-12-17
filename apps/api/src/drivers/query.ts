import type { Driver, SortField } from './types.js';

// Search by name or phone
export function searchDrivers(drivers: Driver[], search: string): Driver[] {
  const text = search.trim().toLowerCase();
  if (!text) return drivers;

  // compare digits only: "250274" matches "(250) 274-9779"
  const digits = text.replace(/\D/g, '');

  return drivers.filter((driver) => {
    if (driver.fullName.toLowerCase().includes(text)) return true;

    // at least 3 digits
    if (digits.length >= 3 && driver.phone) {
      return driver.phone.replace(/\D/g, '').includes(digits);
    }
    return false;
  });
}

// Filter by status. "all" = no filter
export function filterByStatus(drivers: Driver[], status: string): Driver[] {
  if (status === 'all') return drivers;
  return drivers.filter((driver) => driver.status === status);
}

// Value used for sorting
function getSortValue(driver: Driver, field: SortField): string | number | null {
  if (field === 'name') return driver.fullName;
  if (field === 'issues') return driver.issues.length;
  return driver[field];
}

// Sort by field. Empty values always go last
export function sortDrivers(drivers: Driver[], field: SortField, order: 'asc' | 'desc'): Driver[] {
  // copy, so the original array is not changed
  return [...drivers].sort((a, b) => {
    const valueA = getSortValue(a, field);
    const valueB = getSortValue(b, field);

    if (valueA === null && valueB === null) return 0;
    if (valueA === null) return 1;
    if (valueB === null) return -1;

    let result: number;
    if (typeof valueA === 'number' && typeof valueB === 'number') {
      result = valueA - valueB;
    } else {
      // numeric: "9" < "10"
      result = String(valueA).localeCompare(String(valueB), 'en', { numeric: true });
    }

    return order === 'asc' ? result : -result;
  });
}

// Count drivers per status: { all: 200, active: 128, ... }
export function countByStatus(drivers: Driver[]): Record<string, number> {
  const counts: Record<string, number> = { all: drivers.length };
  for (const driver of drivers) {
    counts[driver.status] = (counts[driver.status] ?? 0) + 1;
  }
  return counts;
}

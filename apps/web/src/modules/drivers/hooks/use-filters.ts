import { useEffect, useState } from 'react';
import type { Filters, SortField } from '../types';
import { STATUS_OPTIONS } from '../utils';

const SORT_FIELDS = ['name', 'phone', 'state', 'status', 'hiredAt', 'issues'];
const STATUSES = STATUS_OPTIONS.map((option) => option.value);

function readUrl(): Filters {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('status') ?? '';
  const sort = params.get('sort') ?? '';

  return {
    search: params.get('search') ?? '',
    status: STATUSES.includes(status) ? status : 'all',
    sort: SORT_FIELDS.includes(sort) ? (sort as SortField) : 'name',
    order: params.get('order') === 'desc' ? 'desc' : 'asc',
    driver: params.get('driver'),
  };
}

function writeUrl(filters: Filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.status !== 'all') params.set('status', filters.status);
  if (filters.sort !== 'name') params.set('sort', filters.sort);
  if (filters.order !== 'asc') params.set('order', filters.order);
  if (filters.driver) params.set('driver', filters.driver);

  const query = params.toString();
  window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

// Filters live in the URL, so a link opens the same view
export function useFilters() {
  const [filters, setFilters] = useState(readUrl);

  useEffect(() => {
    writeUrl(filters);
  }, [filters]);

  function update(changes: Partial<Filters>) {
    setFilters((prev) => ({ ...prev, ...changes }));
  }

  return { filters, update };
}

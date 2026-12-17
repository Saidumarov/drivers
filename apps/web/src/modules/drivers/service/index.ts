import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/api/client';
import type { Driver, DriversResponse, Filters } from '../types';

async function getDrivers(filters: Filters) {
  const { sort, search, status, order } = filters;
  const res = await api.get<DriversResponse>('/drivers', {
    params: { search, sort, status, order },
  });
  return res.data;
}

async function getDriver(id: string) {
  const res = await api.get<{ data: Driver }>(`/drivers/${id}`);
  return res.data.data;
}

export function useDrivers(filters: Filters) {
  const { search, status, sort, order } = filters;
  return useQuery({
    queryKey: ['drivers', search, sort, order, status],
    queryFn: () => getDrivers(filters),
    placeholderData: keepPreviousData,
  });
}

export function useDriver(id: string | null, fromList?: Driver) {
  return useQuery({
    queryKey: ['driver', id],
    queryFn: () => getDriver(id!),
    enabled: id !== null,
    placeholderData: fromList,
  });
}

import type { Status } from '../types';

export const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'onboarding', label: 'Onboarding' },
  { value: 'on_leave', label: 'On leave' },
  { value: 'terminated', label: 'Terminated' },
];

export const STATUS_LABELS: Record<Status, string> = {
  active: 'Active',
  onboarding: 'Onboarding',
  on_leave: 'On leave',
  terminated: 'Terminated',
  unknown: 'Unknown',
};

// "2024-04-18" -> "Apr 18, 2024"
export function formatDate(date: string | null) {
  if (!date) return '—';
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function isPast(date: string | null) {
  if (!date) return false;
  const today = new Date().toISOString().slice(0, 10);
  return date < today;
}

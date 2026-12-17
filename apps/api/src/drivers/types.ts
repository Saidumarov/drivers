// Driver statuses
export type Status = 'active' | 'onboarding' | 'on_leave' | 'terminated' | 'unknown';

// Valid statuses in the data ("unknown" is set by us)
export const STATUSES: string[] = ['active', 'onboarding', 'on_leave', 'terminated'];

// Fields you can sort by
export type SortField =
  'name' | 'phone' | 'state' | 'status' | 'hiredAt' | 'truckNumber' | 'cdlExpiresAt' | 'issues';

export const SORT_FIELDS: string[] = [
  'name',
  'phone',
  'state',
  'status',
  'hiredAt',
  'truckNumber',
  'cdlExpiresAt',
  'issues',
];

// Record from drivers.json (not trusted)
export type RawDriver = Record<string, unknown>;

// A data problem: which field and what is wrong
export interface Issue {
  field: string;
  message: string;
}

// Clean driver. Bad values are null
export interface Driver {
  id: string;
  firstName: string | null;
  lastName: string | null;
  fullName: string;
  phone: string | null;
  email: string | null;
  state: string | null;
  status: Status;
  hiredAt: string | null;
  truckNumber: string | null;
  yearsExperience: number | null;
  cdlExpiresAt: string | null;
  notes: string;
  issues: Issue[];
}

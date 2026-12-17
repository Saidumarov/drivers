export type Status = 'active' | 'onboarding' | 'on_leave' | 'terminated' | 'unknown';

export type SortField = 'name' | 'phone' | 'state' | 'status' | 'hiredAt' | 'issues';

export type Order = 'asc' | 'desc';

export interface Issue {
  field: string;
  message: string;
}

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

export interface DriversResponse {
  data: Driver[];
  meta: {
    total: number;
    count: number;
    statusCounts: Record<string, number>;
  };
}

// Everything we keep in the URL
export interface Filters {
  search: string;
  status: string;
  sort: SortField;
  order: Order;
  driver: string | null;
}

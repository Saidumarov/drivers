import { STATUSES, type Driver, type Issue, type RawDriver, type Status } from './types.js';

const US_STATES = [
  'AL',
  'AK',
  'AZ',
  'AR',
  'CA',
  'CO',
  'CT',
  'DE',
  'FL',
  'GA',
  'HI',
  'ID',
  'IL',
  'IN',
  'IA',
  'KS',
  'KY',
  'LA',
  'ME',
  'MD',
  'MA',
  'MI',
  'MN',
  'MS',
  'MO',
  'MT',
  'NE',
  'NV',
  'NH',
  'NJ',
  'NM',
  'NY',
  'NC',
  'ND',
  'OH',
  'OK',
  'OR',
  'PA',
  'RI',
  'SC',
  'SD',
  'TN',
  'TX',
  'UT',
  'VT',
  'VA',
  'WA',
  'WV',
  'WI',
  'WY',
  'DC',
];

// Trim text. Empty -> null
export function cleanText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text === '' ? null : text;
}

// Format as (XXX) XXX-XXXX. Not 10 digits -> null
export function formatPhone(phone: string): string | null {
  let digits = phone.replace(/\D/g, ''); // keep digits only

  // remove US country code "1"
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  if (digits.length !== 10) return null;

  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

// Check the date exists (2023-02-30 does not)
function isRealDate(iso: string): boolean {
  const date = new Date(iso);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso;
}

// Parse a date to YYYY-MM-DD, or null
export function parseDate(value: unknown): string | null {
  const text = cleanText(value);
  if (!text) return null;

  // 2024-04-18
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    return isRealDate(text) ? text : null;
  }

  // 18/04/2024 (day/month/year)
  // Only when day > 12, otherwise 04/05 is ambiguous
  const match = text.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) {
    const [, day, month, year] = match;
    if (Number(day) <= 12) return null;
    const iso = `${year}-${month}-${day}`;
    return isRealDate(iso) ? iso : null;
  }

  return null;
}

// Clean one record and collect its issues
export function normalizeDriver(raw: RawDriver, today: string): Driver {
  const issues: Issue[] = [];

  // Name
  const firstName = cleanText(raw.firstName);
  const lastName = cleanText(raw.lastName);
  if (!firstName) issues.push({ field: 'firstName', message: 'First name is missing.' });
  if (!lastName) issues.push({ field: 'lastName', message: 'Last name is missing.' });

  const fullName = [firstName, lastName].filter(Boolean).join(' ') || 'Unnamed driver';

  // Phone
  let phone = cleanText(raw.phone);
  if (!phone) {
    issues.push({ field: 'phone', message: 'Phone number is missing.' });
  } else if (formatPhone(phone)) {
    phone = formatPhone(phone);
  } else {
    // keep the bad value so HR can fix it
    issues.push({ field: 'phone', message: `"${phone}" is not a valid US phone number.` });
  }

  // Email
  const email = cleanText(raw.email);
  if (!email) issues.push({ field: 'email', message: 'Email is missing.' });

  // State
  let state = cleanText(raw.state)?.toUpperCase() ?? null;
  if (!state) {
    issues.push({ field: 'state', message: 'State is missing.' });
  } else if (!US_STATES.includes(state)) {
    issues.push({ field: 'state', message: `"${state}" is not a US state.` });
    state = null;
  }

  // Status: "ACTIVE" -> "active"
  const rawStatus = cleanText(raw.status)?.toLowerCase() ?? '';
  let status: Status = 'unknown';
  if (STATUSES.includes(rawStatus)) {
    status = rawStatus as Status;
  } else {
    issues.push({ field: 'status', message: `Unknown status "${String(raw.status)}".` });
  }

  // Hire date
  const hiredAt = parseDate(raw.hiredAt);
  if (!hiredAt) {
    const original = cleanText(raw.hiredAt);
    issues.push({
      field: 'hiredAt',
      message: original ? `Hire date "${original}" could not be read.` : 'Hire date is missing.',
    });
  } else {
    if (hiredAt !== raw.hiredAt) {
      // format was changed, HR should check
      issues.push({
        field: 'hiredAt',
        message: `Hire date was "${String(raw.hiredAt)}", read as ${hiredAt}.`,
      });
    }
    if (hiredAt > today) {
      issues.push({ field: 'hiredAt', message: `Hire date ${hiredAt} is in the future.` });
    }
  }

  // CDL (driver license) expiry
  const cdlExpiresAt = parseDate(raw.cdlExpiresAt);
  if (!cdlExpiresAt) {
    issues.push({ field: 'cdlExpiresAt', message: 'CDL expiry date is missing or invalid.' });
  } else if (hiredAt && cdlExpiresAt < hiredAt) {
    issues.push({ field: 'cdlExpiresAt', message: 'CDL expired before the hire date.' });
  }

  // Experience: cannot be negative
  let yearsExperience: number | null = null;
  if (typeof raw.yearsExperience === 'number' && raw.yearsExperience >= 0) {
    yearsExperience = raw.yearsExperience;
  } else {
    issues.push({
      field: 'yearsExperience',
      message: `Years of experience "${String(raw.yearsExperience)}" is not valid.`,
    });
  }

  // Truck: "N/A" means no truck
  let truckNumber = cleanText(raw.truckNumber);
  if (truckNumber?.toUpperCase() === 'N/A') truckNumber = null;
  if (!truckNumber && status === 'active') {
    issues.push({ field: 'truckNumber', message: 'Active driver has no truck assigned.' });
  }

  return {
    id: String(raw.id),
    firstName,
    lastName,
    fullName,
    phone,
    email,
    state,
    status,
    hiredAt,
    truckNumber,
    yearsExperience,
    cdlExpiresAt,
    notes: cleanText(raw.notes) ?? '',
    issues,
  };
}

// Add an issue to drivers that share the same value
function markDuplicates(
  drivers: Driver[],
  field: 'phone' | 'truckNumber',
  makeMessage: (otherIds: string) => string,
) {
  // group by value: { "(549) 815-1861": [driver1, driver2] }
  const groups = new Map<string, Driver[]>();
  for (const driver of drivers) {
    const value = driver[field];
    if (!value) continue;
    const group = groups.get(value) ?? [];
    group.push(driver);
    groups.set(value, group);
  }

  // 2+ drivers in a group = duplicate
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    for (const driver of group) {
      const otherIds = group
        .filter((other) => other !== driver)
        .map((other) => other.id)
        .join(', ');
      driver.issues.push({ field, message: makeMessage(otherIds) });
    }
  }
}

// Clean all records, then check duplicates
export function normalizeDrivers(rawDrivers: RawDriver[], today: string): Driver[] {
  const drivers = rawDrivers.map((raw) => normalizeDriver(raw, today));

  markDuplicates(drivers, 'phone', (ids) => `Same phone number as ${ids}.`);

  // only working drivers; a terminated driver's old truck is fine
  const working = drivers.filter((driver) => driver.status !== 'terminated');
  markDuplicates(working, 'truckNumber', (ids) => `Truck is also assigned to ${ids}.`);

  return drivers;
}

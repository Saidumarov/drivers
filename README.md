# Drivers

Test task: a drivers list for HR.

- `apps/api` - Express + TypeScript
- `apps/web` - React, Vite, Tailwind, shadcn/ui

## Run

```bash
pnpm install
pnpm dev
```

Web: http://localhost:5173, API: http://localhost:3001

## Data

I fixed some data in the API, but I did not change `drivers.json`. What I did:

- `"ACTIVE"` - changed to `active`
- phones in different formats - now all shown as `(XXX) XXX-XXXX`
- bad phone - kept as it is, with a warning
- date `18/04/2024` - read as April 18, with a warning
- hire date in the future, negative experience, CDL expired before hire - warning
- truck `"N/A"` - no truck
- same phone or same truck for two drivers - warning on both

## What I did

- search, filter and sort are done on the server
- search waits 300 ms after typing

## Time

About 5 hours.

## With more time

- tests
- pagination

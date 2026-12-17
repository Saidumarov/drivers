import { useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Skeleton } from '@/components/ui/skeleton';
import { getErrorMessage } from '@/api/client';
import { useDriver } from '../service';
import type { Driver } from '../types';
import { formatDate, isPast } from '../utils';
import StatusBadge from './status-badge';

interface Props {
  id: string | null;
  fromList?: Driver;
  onClose: () => void;
}

interface RowProps {
  label: string;
  value: string | null;
  danger?: boolean;
}

const DriverDrawer = ({ id, fromList, onClose }: Props) => {
  const [shownId, setShownId] = useState(id);
  if (id !== null && id !== shownId) setShownId(id);

  const { data: driver, error, isPending } = useDriver(shownId, fromList);

  return (
    <Drawer direction="right" open={id !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent>
        <DrawerHeader className="flex-row items-start justify-between">
          <div className="space-y-2 flex items-start">
            <DrawerTitle className="text-lg">{driver?.fullName ?? 'Driver'}</DrawerTitle>
            <div className="pl-4">{driver && <StatusBadge status={driver.status} />}</div>
          </div>
          <DrawerClose asChild className="bg-accent rounded-2xl cursor-pointer">
            <Button variant="ghost" size="icon" aria-label="Close">
              <X />
            </Button>
          </DrawerClose>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {error && <p className="text-destructive">{getErrorMessage(error)}</p>}
          {isPending && !error && <Loading />}
          {driver && <Details driver={driver} />}
        </div>
      </DrawerContent>
    </Drawer>
  );
};

const Details = ({ driver }: { driver: Driver }) => {
  const cdlExpired = isPast(driver.cdlExpiresAt);

  return (
    <div className="space-y-5">
      {driver.issues.length > 0 && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-300">
          <p className="mb-2 flex items-center gap-2 font-medium">
            <AlertTriangle className="size-4" />
            Data issues
          </p>
          <ul className="list-disc space-y-1 pl-5 text-xs">
            {driver.issues.map((issue) => (
              <li key={issue.field + issue.message}>{issue.message}</li>
            ))}
          </ul>
        </div>
      )}

      <dl className="divide-y rounded-lg border">
        <Row label="Phone" value={driver.phone} />
        <Row label="Email" value={driver.email} />
        <Row label="State" value={driver.state} />
        <Row label="Hire date" value={formatDate(driver.hiredAt)} />
        <Row label="Truck" value={driver.truckNumber} />
        <Row
          label="Experience"
          value={driver.yearsExperience === null ? null : `${driver.yearsExperience} years`}
        />
        <Row
          label="CDL expires"
          value={formatDate(driver.cdlExpiresAt) + (cdlExpired ? ' (expired)' : '')}
          danger={cdlExpired}
        />
      </dl>

      {driver.notes && (
        <div>
          <p className="mb-1 text-xs text-muted-foreground">Notes</p>
          <p>{driver.notes}</p>
        </div>
      )}
    </div>
  );
};

const Row = ({ label, value, danger }: RowProps) => {
  return (
    <div className="flex justify-between gap-4 px-3 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className={danger ? 'text-red-400' : ''}>{value ?? '—'}</dd>
    </div>
  );
};

const Loading = () => {
  return (
    <div className="space-y-3">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-5 w-3/4" />
    </div>
  );
};

export default DriverDrawer;

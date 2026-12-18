import { AlertTriangle, ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import type { Driver, Filters, SortField } from '../types';
import { formatDate } from '../utils';
import StatusBadge from './status-badge';

const COLUMNS: { field: SortField; label: string }[] = [
  { field: 'name', label: 'Name' },
  { field: 'phone', label: 'Phone' },
  { field: 'state', label: 'State' },
  { field: 'status', label: 'Status' },
  { field: 'hiredAt', label: 'Hire date' },
  { field: 'issues', label: 'Data' },
];

interface Props {
  drivers?: Driver[];
  filters: Filters;
  onSort: (sort: SortField) => void;
  onSelect: (id: string) => void;
  faded: boolean;
}

interface SortButtonProps {
  label: string;
  active: boolean;
  order: 'asc' | 'desc';
  onClick: () => void;
}

const DriversTable = ({ drivers, filters, onSort, onSelect, faded }: Props) => {
  return (
    <Table>
      <TableHeader className="sticky top-0 z-10 bg-card ">
        <TableRow className="hover:bg-transparent">
          {COLUMNS.map((column) => (
            <TableHead key={column.field}>
              <SortButton
                label={column.label}
                active={filters.sort === column.field}
                order={filters.order}
                onClick={() => onSort(column.field)}
              />
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody className={faded ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
        {!drivers && <LoadingRows />}

        {drivers?.map((driver) => (
          <TableRow
            key={driver.id}
            onClick={() => onSelect(driver.id)}
            data-state={filters.driver === driver.id ? 'selected' : undefined}
            className="cursor-pointer"
          >
            <TableCell className="font-medium">{driver.fullName}</TableCell>
            <TableCell className="tabular-nums">{driver.phone ?? '—'}</TableCell>
            <TableCell>{driver.state ?? '—'}</TableCell>
            <TableCell>
              <StatusBadge status={driver.status} />
            </TableCell>
            <TableCell className="tabular-nums">{formatDate(driver.hiredAt)}</TableCell>
            <TableCell>
              <IssuesIcon driver={driver} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

const SortButton = ({ label, active, order, onClick }: SortButtonProps) => {
  let icon = <ArrowUpDown className="size-3.5 opacity-40" />;
  if (active) {
    icon = order === 'asc' ? <ArrowUp className="size-3.5" /> : <ArrowDown className="size-3.5" />;
  }

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1 hover:text-foreground cursor-pointer"
    >
      {label}
      {icon}
    </button>
  );
};

const IssuesIcon = ({ driver }: { driver: Driver }) => {
  if (driver.issues.length === 0) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex items-center gap-1 text-amber-400">
          <AlertTriangle className="size-4" />
          {driver.issues.length}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        {driver.issues.map((issue) => (
          <p key={issue.field + issue.message}>{issue.message}</p>
        ))}
      </TooltipContent>
    </Tooltip>
  );
};

const LoadingRows = () => {
  return Array.from({ length: 16 }, (_, i) => (
    <TableRow key={i}>
      {COLUMNS.map((column) => (
        <TableCell key={column.field}>
          <Skeleton className="h-4 w-24" />
        </TableCell>
      ))}
    </TableRow>
  ));
};

export default DriversTable;

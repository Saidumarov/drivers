import { Badge } from '@/components/ui/badge';
import type { Status } from '../types';
import { STATUS_LABELS } from '../utils';

const COLORS: Record<Status, string> = {
  active: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400',
  onboarding: 'border-sky-500/30 bg-sky-500/10 text-sky-400',
  on_leave: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
  terminated: 'border-zinc-500/30 bg-zinc-500/10 text-zinc-400',
  unknown: 'border-red-500/30 bg-red-500/10 text-red-400',
};

const StatusBadge = ({ status }: { status: Status }) => {
  return (
    <Badge variant="outline" className={COLORS[status]}>
      {STATUS_LABELS[status]}
    </Badge>
  );
};

export default StatusBadge;

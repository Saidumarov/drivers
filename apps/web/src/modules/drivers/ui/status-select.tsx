import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { STATUS_OPTIONS } from '../utils';

interface Props {
  value: string;
  onChange: (value: string) => void;
  counts?: Record<string, number>;
}

const StatusSelect = ({ value, onChange, counts }: Props) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full rounded-2xl sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="rounded-2xl">
        {STATUS_OPTIONS.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
            {counts && (
              <span className="ml-auto text-xs text-muted-foreground tabular-nums">
                {counts[option.value] ?? 0}
              </span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default StatusSelect;

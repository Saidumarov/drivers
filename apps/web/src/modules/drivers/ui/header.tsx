import type { Filters } from '../types';
import SearchInput from './search-input';
import StatusSelect from './status-select';

interface Props {
  filters: Filters;
  onChange: (changes: Partial<Filters>) => void;
  counts?: Record<string, number>;
}

const Header = ({ filters, onChange, counts }: Props) => {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-xl font-semibold">Drivers</h1>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <SearchInput value={filters.search} onChange={(search) => onChange({ search })} />
        <StatusSelect
          value={filters.status}
          onChange={(status) => onChange({ status })}
          counts={counts}
        />
      </div>
    </div>
  );
};

export default Header;

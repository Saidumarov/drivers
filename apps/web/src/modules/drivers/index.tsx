import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getErrorMessage } from '@/api/client';
import { useDrivers } from './service';
import type { SortField } from './types';
import { useFilters } from './hooks/use-filters';
import DriverDrawer from './ui/driver-drawer';
import DriversTable from './ui/drivers-table';
import Header from './ui/header';

const Drivers = () => {
  const { filters, update } = useFilters();
  const { data, error, isFetching, refetch } = useDrivers(filters);

  const drivers = data?.data;
  const isEmpty = drivers?.length === 0;
  const isRefetching = isFetching && !!data;

  function handleSort(sort: SortField) {
    if (filters.sort === sort) {
      update({ order: filters.order === 'asc' ? 'desc' : 'asc' });
    } else {
      update({ sort, order: 'asc' });
    }
  }

  return (
    <div className="container flex h-dvh flex-col gap-4 py-10">
      <Header filters={filters} onChange={update} counts={data?.meta.statusCounts} />

      <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border bg-card">
        <div className="scrollbar h-full overflow-auto [&_[data-slot=table-container]]:overflow-visible">
          <div className="sticky top-0 z-20 h-0.5 overflow-hidden">
            {isRefetching && <div className="h-full w-1/4 animate-progress bg-foreground" />}
          </div>

          {error ? (
            <Message title="Could not load drivers" text={getErrorMessage(error)}>
              <Button variant="outline" onClick={() => refetch()}>
                Try again
              </Button>
            </Message>
          ) : (
            <DriversTable
              drivers={drivers}
              filters={filters}
              onSort={handleSort}
              onSelect={(id) => update({ driver: id })}
              faded={isRefetching}
            />
          )}

          {isEmpty && (
            <Message title="No drivers found" text="Try another search or status.">
              <Button variant="outline" onClick={() => update({ search: '', status: 'all' })}>
                Clear filters
              </Button>
            </Message>
          )}
        </div>
      </div>

      <DriverDrawer
        id={filters.driver}
        fromList={drivers?.find((d) => d.id === filters.driver)}
        onClose={() => update({ driver: null })}
      />
    </div>
  );
};

interface MessageProps {
  title: string;
  text: string;
  children: React.ReactNode;
}

const Message = ({ title, text, children }: MessageProps) => {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <SearchX className="size-8 text-muted-foreground" />
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground">{text}</p>
      <div className="mt-2">{children}</div>
    </div>
  );
};

export default Drivers;

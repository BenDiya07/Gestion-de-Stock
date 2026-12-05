import type { ReactNode } from 'react';
import { Search } from 'lucide-react';
import { Input } from './ui/input';
import { cn } from './ui/utils';

interface DataTableToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  filters?: ReactNode;
  actions?: ReactNode;
  count?: number;
  countLabel?: string;
  className?: string;
}

export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  filters,
  actions,
  count,
  countLabel = 'élément',
  className,
}: DataTableToolbarProps) {
  const countText =
    typeof count === 'number'
      ? `${count} ${countLabel}${count > 1 ? 's' : ''}`
      : undefined;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={searchPlaceholder}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            className="pl-9"
            aria-label={searchPlaceholder}
          />
        </div>
        {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
        {actions && <div className="flex flex-wrap items-center gap-2 sm:ml-auto">{actions}</div>}
      </div>
      {countText && <p className="text-xs text-muted-foreground">{countText}</p>}
    </div>
  );
}

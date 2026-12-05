import { ArrowDownRight, ArrowUpRight, Minus, type LucideIcon } from 'lucide-react';
import { cn } from './ui/utils';

export interface KpiTrend {
  label: string;
  direction: 'up' | 'down' | 'flat';
}

interface KpiCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  trend?: KpiTrend;
  trendLabel?: string;
  className?: string;
}

const trendStyles = {
  up: 'text-success',
  down: 'text-danger',
  flat: 'text-muted-foreground',
};

const TrendIcon = {
  up: ArrowUpRight,
  down: ArrowDownRight,
  flat: Minus,
};

export function KpiCard({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  trendLabel,
  className,
}: KpiCardProps) {
  const IconTrend = trend ? TrendIcon[trend.direction] : null;

  return (
    <div className={cn('rounded-xl border border-border bg-card p-5', className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 break-words text-[26px] font-bold leading-tight tracking-tight text-foreground">
            {value}
          </p>
          {trend && IconTrend && (
            <p
              className={cn(
                'mt-2 flex flex-wrap items-center gap-1 text-xs font-medium',
                trendStyles[trend.direction]
              )}
            >
              <IconTrend className="size-3.5" aria-hidden="true" />
              <span>{trend.label}</span>
              {trendLabel && (
                <span className="font-normal text-muted-foreground">{trendLabel}</span>
              )}
            </p>
          )}
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </div>
  );
}

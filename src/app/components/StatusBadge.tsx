import type { ReactNode } from 'react';
import { Badge } from './ui/badge';
import { cn } from './ui/utils';

type StatusTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

const toneClasses: Record<StatusTone, string> = {
  success: 'border-transparent bg-success/10 text-success',
  warning: 'border-transparent bg-warning/10 text-warning',
  info: 'border-transparent bg-info/10 text-info',
  danger: 'border-transparent bg-danger/10 text-danger',
  neutral: 'border-border bg-muted text-muted-foreground',
};

interface StatusBadgeProps {
  tone: StatusTone;
  children: ReactNode;
  className?: string;
}

export function StatusBadge({ tone, children, className }: StatusBadgeProps) {
  return (
    <Badge variant="outline" className={cn(toneClasses[tone], className)}>
      {children}
    </Badge>
  );
}

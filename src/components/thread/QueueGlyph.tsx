import { cn } from '@/lib/utils/cn';

/** Share of the fullest queue. The root keeps a few jobs visible beside thousands. */
export function queueLevel(jobs: number | null | undefined, most: number): number {
  if (!jobs || jobs <= 0 || most <= 0) return 0;
  return Math.max(0.12, Math.sqrt(Math.min(jobs, most) / most));
}

/** Bars for the backlog of a queue: the more jobs, the more of them are filled. */
export function QueueGlyph({
  level,
  paused = false,
  className,
}: {
  /** 0 is empty, 1 full. */
  level: number;
  paused?: boolean;
  className?: string;
}) {
  const filled = Math.ceil(Math.min(1, Math.max(0, level)) * 4);
  return (
    <svg
      viewBox="0 0 28 28"
      className={cn('h-7 w-7 shrink-0', className)}
      fill="none"
      aria-hidden="true"
    >
      {[0, 1, 2, 3].map((row) => (
        <rect
          key={row}
          x="4"
          y={21 - row * 5.5}
          width="20"
          height="3.5"
          rx="1.5"
          className={
            row < filled
              ? paused
                ? 'fill-status-warning'
                : 'fill-primary'
              : 'fill-foreground/15'
          }
        />
      ))}
    </svg>
  );
}

/** The drawing of an empty list. */
export function EmptyIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 132 56" className={cn('h-14 w-32', className)} aria-hidden="true">
      {[8, 24, 40].map((y) => (
        <rect key={y} x="26" y={y} width="80" height="8" rx="4" className="fill-foreground/15" />
      ))}
    </svg>
  );
}

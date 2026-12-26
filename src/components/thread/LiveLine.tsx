/**
 * The home page's view of what happens now: a timeline of the realtime job events, above the
 * waiting jobs of each queue and the running, completed and dead-letter totals.
 */

import { useCallback, useRef } from 'react';
import { formatNumber } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';
import { useWebSocketEvents } from '@/lib/websocket';
import { RollingText } from '@/components/ui/rolling-text';
import { activityMark, MAX_MARKS, WINDOW_MS, type ActivityKind } from './live-line-geometry';

export interface LiveLineQueue {
  /** `null` for the row that stands for all queues without a row of their own. */
  name: string | null;
  label: string;
  pending: number;
  processing: number;
  paused: boolean;
}

interface LiveLineProps {
  queues: LiveLineQueue[];
  processing: number;
  completed24h: number;
  deadletter: number;
  /** Connected workers; `undefined` while that is not known. */
  workers?: number;
}

const plural = (count: number, one: string) =>
  `${formatNumber(count)} ${one}${count === 1 ? '' : 's'}`;

export function LiveLine({ queues, processing, completed24h, deadletter, workers }: LiveLineProps) {
  const timeline = useRef<HTMLDivElement>(null);
  const latest = useRef(queues);
  latest.current = queues;

  const mark = useCallback((kind: ActivityKind, queueName: string) => {
    const layer = timeline.current;
    if (!layer || document.hidden || layer.childElementCount >= MAX_MARKS) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const isShown = latest.current.some((queue) => queue.name === queueName || queue.name === null);
    if (!isShown && (kind === 'arrives' || kind === 'starts' || kind === 'returns')) return;

    const element = activityMark(kind);
    layer.append(element);
    const drift = element.animate?.(
      [
        { left: '100%', opacity: 1 },
        { opacity: 1, offset: 0.8 },
        { left: '0%', opacity: 0 },
      ],
      { duration: WINDOW_MS, easing: 'linear' }
    );
    if (drift) drift.onfinish = drift.oncancel = () => element.remove();
    else element.remove();
  }, []);

  useWebSocketEvents((event) => {
    const { queue_name: queue, new_status: status } = event.payload as {
      queue_name?: string;
      new_status?: string;
    };
    if (!queue) return;
    if (event.type === 'job.created') mark('arrives', queue);
    else if (event.type === 'job.completed') mark('completes', queue);
    else if (event.type === 'job.status') {
      if (status === 'processing') mark('starts', queue);
      else if (status === 'deadletter') mark('dies', queue);
      else if (status === 'scheduled') mark('returns', queue);
    }
  });

  const waiting = queues.reduce((sum, queue) => sum + queue.pending, 0);
  const isStranded = workers === 0 && waiting > 0;

  return (
    <section
      aria-labelledby="live-line-title"
      className="space-y-4 rounded-lg bg-sidebar p-5 text-white shadow-xs"
    >
      <h2 id="live-line-title" className="sr-only">
        Jobs right now
      </h2>
      <div>
        <div
          ref={timeline}
          className="live-events relative h-12 overflow-hidden border-b border-white/20"
          aria-hidden="true"
        />
        <p className="mt-1 flex justify-between text-xs text-white/60">
          <span>{WINDOW_MS / 1000} s ago</span>
          <span>now</span>
        </p>
      </div>

      <ul className="grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
        {queues.map((queue) => (
          <li key={queue.label} className="flex items-baseline gap-2">
            <a
              href={queue.name === null ? '/queues' : `/queues/${encodeURIComponent(queue.name)}`}
              className="min-w-0 truncate text-white/90 hover:text-white hover:underline"
            >
              {queue.label}
            </a>
            {queue.paused && <span className="text-xs text-thread-warning">paused</span>}
            <span className="ml-auto font-semibold tabular-nums">
              <RollingText>{formatNumber(queue.pending)}</RollingText>
            </span>
          </li>
        ))}
        {queues.length === 0 && <li className="text-white/75">Waiting for the first job</li>}
      </ul>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <a href="/workers" className="text-sm text-white/75 hover:text-white">
          <span className="font-semibold text-white tabular-nums">{formatNumber(processing)}</span>{' '}
          running
          {workers !== undefined && (
            <>
              {' · '}
              <span className={isStranded ? 'text-thread-warning' : undefined}>
                {workers === 0 ? 'no worker connected' : plural(workers, 'worker')}
              </span>
            </>
          )}
        </a>
        <div className="flex gap-8 text-right">
          <Total href="/jobs?status=completed" label="completed in 24 h">
            {formatNumber(completed24h)}
          </Total>
          <Total href="/jobs/dlq" label="in dead letter" isLost={deadletter > 0}>
            {formatNumber(deadletter)}
          </Total>
        </div>
      </div>
    </section>
  );
}

function Total({
  href,
  label,
  isLost = false,
  children,
}: {
  href: string;
  label: string;
  isLost?: boolean;
  children: string;
}) {
  return (
    <a href={href} className="group">
      <span
        className={cn(
          'block text-2xl leading-tight font-semibold tabular-nums',
          isLost ? 'text-thread-lost' : 'text-white'
        )}
      >
        <RollingText>{children}</RollingText>
      </span>{' '}
      <span className="block text-xs whitespace-nowrap text-white/75 group-hover:text-white">
        {label}
      </span>
    </a>
  );
}

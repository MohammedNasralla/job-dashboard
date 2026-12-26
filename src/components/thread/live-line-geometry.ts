/** Settings of the live activity timeline: the newest event is on the right, older ones drift left. */

export type ActivityKind = 'arrives' | 'starts' | 'returns' | 'completes' | 'dies';

/** How long an event stays on the timeline. */
export const WINDOW_MS = 20_000;
/** Marks on the timeline at once. A busy account sends more events than an eye can follow. */
export const MAX_MARKS = 48;

export const MARK_CLASS: Record<ActivityKind, string> = {
  arrives: 'h-4 bg-thread',
  starts: 'h-6 bg-thread',
  returns: 'h-6 bg-status-pending',
  completes: 'h-8 bg-white',
  dies: 'h-10 bg-status-failed',
};

export function activityMark(kind: ActivityKind): HTMLSpanElement {
  const mark = document.createElement('span');
  mark.className = `absolute bottom-0 w-1 -translate-x-full rounded-sm ${MARK_CLASS[kind]}`;
  mark.style.left = '100%';
  return mark;
}

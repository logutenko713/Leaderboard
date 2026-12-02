import type { EventStatus } from '../../types/event';

const statusConfig: Record<EventStatus, { label: string; className: string }> = {
  scoring: {
    label: 'Идёт оценка',
    className: 'text-success',
  },
  draft: {
    label: 'Черновик',
    className: 'text-tertiary',
  },
  closed: {
    label: 'Закрыто',
    className: 'text-on-surface-variant',
  },
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const config = statusConfig[status];

  return (
    <span className={`text-label-md whitespace-nowrap ${config.className}`}>{config.label}</span>
  );
}
import { useNavigate } from 'react-router';
import type { EventKind, FacultyEvent } from '../../types/event';
import { EventStatusBadge } from './EventStatusBadge';

const kindLabel: Record<EventKind, string> = {
  predefense: 'Предзащита',
  defense: 'Защита',
};

function plural(count: number, one: string, few: string, many: string): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00`).toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function EventRow({ event }: { event: FacultyEvent }) {
  const navigate = useNavigate();

  const rooms =
    event.roomCount === 0
      ? 'нет аудиторий'
      : `${event.roomCount} ${plural(event.roomCount, 'аудитория', 'аудитории', 'аудиторий')}`;
  const teams =
    event.teamCount === 0
      ? 'нет команд'
      : `${event.teamCount} ${plural(event.teamCount, 'команда', 'команды', 'команд')}`;
  const progress = event.scoreTotal > 0 ? (event.scoredCount / event.scoreTotal) * 100 : 0;

  return (
    <article
      onClick={() => navigate(`/events/${event.id}`)}
      className="rounded-lg border border-outline-variant bg-white px-4 py-4 sm:px-6 flex flex-col lg:flex-row lg:items-center gap-4 hover:border-primary hover:shadow-sm cursor-pointer transition-all"
    >
      <div className="lg:w-80 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h2 className="text-body-lg font-semibold text-on-surface">{event.title}</h2>
          <span className="px-2 py-0.5 rounded-full bg-primary-container/15 text-label-sm text-on-primary-container">
            {kindLabel[event.kind]}
          </span>
        </div>
        <p className="mt-1 inline-flex items-center gap-1 text-label-md text-on-surface-variant">
          <span className="material-symbols-outlined text-base">calendar_today</span>
          {formatDate(event.date)}
        </p>
      </div>

      <div className="text-label-md text-on-surface-variant lg:w-40">
        <p className="inline-flex items-center gap-2">
          <span className="material-symbols-outlined text-base">meeting_room</span>
          {rooms}
        </p>
        <p className="mt-1 inline-flex items-center gap-2">
          <span className="material-symbols-outlined text-base">groups</span>
          {teams}
        </p>
      </div>

      <div className="flex-1 min-w-[160px]">
        <div className="mb-1 flex items-center justify-between text-label-sm text-on-surface-variant">
          <span>Оценки</span>
          <span>
            {event.scoreTotal > 0 ? `${event.scoredCount} из ${event.scoreTotal}` : '—'}
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
          {event.scoreTotal > 0 && (
            <div className="h-full rounded-full bg-success" style={{ width: `${progress}%` }} />
          )}
        </div>
      </div>

      <EventStatusBadge status={event.status} />
      <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
    </article>
  );
}

export function EventsList({ events }: { events: FacultyEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-outline-variant p-10 text-center text-on-surface-variant">
        Таких мероприятий нет
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}
    </div>
  );
}
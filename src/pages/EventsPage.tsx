import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { createEvent, listEvents } from '../api/eventsMock';
import { listScoresheets } from '../api/scoresheetsMock';
import { CreateEventDialog } from '../components/events/CreateEventDialog';
import { EventsList } from '../components/events/EventsList';
import type { EventKind, EventStatus, FacultyEvent } from '../types/event';
import type { Scoresheet } from '../types/scoresheet';

type StatusFilter = EventStatus | 'all';

const filters: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Все' },
  { value: 'draft', label: 'Черновики' },
  { value: 'scoring', label: 'Идёт оценка' },
  { value: 'closed', label: 'Закрытые' },
];

export function EventsPage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<FacultyEvent[]>([]);
  const [sheets, setSheets] = useState<Scoresheet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  useEffect(() => {
    Promise.all([listEvents(), listScoresheets()])
      .then(([nextEvents, nextSheets]) => {
        setEvents(nextEvents);
        setSheets(nextSheets);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const visibleEvents =
    statusFilter === 'all' ? events : events.filter((event) => event.status === statusFilter);

  const handleCreate = async (input: {
    title: string;
    kind: EventKind;
    date: string;
    scoresheetId: string;
    scoresheetTitle: string;
  }) => {
    const created = await createEvent(input);
    setEvents((current) => [created, ...current]);
    setIsCreateOpen(false);
    navigate(`/events/${created.id}`);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-headline-xl md:text-display-lg text-on-background mb-2">
          Мероприятия
        </h1>
        <p className="text-body-md text-on-surface-variant">Предзащиты и защиты факультета</p>
      </div>

      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap rounded-lg bg-surface-container p-1 gap-1">
          {filters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
              className={`px-4 py-2 rounded-md text-label-md cursor-pointer ${
                statusFilter === filter.value
                  ? 'bg-white text-on-surface shadow-sm'
                  : 'text-on-surface-variant'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded bg-success text-white text-label-md uppercase tracking-wider hover:bg-primary-container transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-xl">add</span>
          Создать мероприятие
        </button>
      </div>

      {isLoading ? (
        <div className="text-on-surface-variant">Загрузка...</div>
      ) : (
        <EventsList events={visibleEvents} />
      )}

      {isCreateOpen && (
        <CreateEventDialog
          sheets={sheets}
          onCancel={() => setIsCreateOpen(false)}
          onCreate={handleCreate}
        />
      )}
    </div>
  );
}
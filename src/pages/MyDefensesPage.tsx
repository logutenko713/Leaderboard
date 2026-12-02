import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExpertDefenseEvents, getAllEvaluations } from '../api/defensesMock';
import type { FacultyEventDetail, FacultyEvent } from '../types/event';
import type { TeamEvaluation } from '../types/defense';

export function MyDefensesPage() {
  const navigate = useNavigate();
  const [activeEvents, setActiveEvents] = useState<FacultyEventDetail[]>([]);
  const [closedEvents, setClosedEvents] = useState<FacultyEvent[]>([]);
  const [evaluations, setEvaluations] = useState<Record<string, TeamEvaluation>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const loadData = () => {
    setIsLoading(true);
    setIsError(false);
    Promise.all([getExpertDefenseEvents(), getAllEvaluations()])
      .then(([{ active, closed }, evals]) => {
        setActiveEvents(active);
        setClosedEvents(closed);
        setEvaluations(evals);
      })
      .catch(() => {
        setIsError(true);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <div className="h-8 w-48 bg-surface-container rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-64 bg-surface-container rounded-lg animate-pulse" />
        </div>
        <div className="rounded-2xl border border-outline-variant bg-white p-6 space-y-4">
          <div className="h-6 w-56 bg-surface-container rounded-lg animate-pulse" />
          <div className="h-4 w-32 bg-surface-container rounded-lg animate-pulse" />
          <div className="h-2 w-full bg-surface-container rounded-full animate-pulse" />
          <div className="h-10 w-full bg-surface-container rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-md mx-auto py-12 space-y-4 text-center">
        <h1 className="text-2xl font-bold text-on-surface">Мои предзащиты</h1>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 text-left">
          <span className="material-symbols-outlined text-rose-600">error</span>
          <span>Не удалось загрузить мероприятия. Проверьте связь и попробуйте снова.</span>
        </div>
        <button
          type="button"
          onClick={loadData}
          className="w-full py-3 rounded-xl border border-success text-success text-xs font-bold uppercase tracking-wider hover:bg-success/5 cursor-pointer"
        >
          ПОВТОРИТЬ
        </button>
      </div>
    );
  }

  if (activeEvents.length === 0 && closedEvents.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold text-on-surface">Мои предзащиты</h1>
        <p className="text-sm text-on-surface-variant">У вас нет активных предзащит</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl lg:text-3xl font-extrabold text-on-surface tracking-tight">
          Мои предзащиты
        </h1>
        <p className="text-xs text-on-surface-variant mt-1">Мероприятия, где вы эксперт</p>
      </div>

      <div className="space-y-4">
        {activeEvents.map((event) => {
          const room = event.rooms[0];
          const totalTeams = room ? room.teams.length : 0;
          const submittedCount = room
            ? room.teams.filter((t) => evaluations[t.id]?.status === 'submitted').length
            : 0;
          const progressPercent = totalTeams > 0 ? (submittedCount / totalTeams) * 100 : 0;

          return (
            <div
              key={event.id}
              className="max-w-md rounded-2xl border border-outline-variant bg-white p-5 lg:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-bold text-on-surface">{event.title}</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold whitespace-nowrap">
                  Идёт оценка
                </span>
              </div>

              <div className="space-y-1 text-xs text-on-surface-variant">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-sm">calendar_today</span>
                  <span>20 октября</span>
                </div>
                {room && (
                  <div className="flex items-center gap-1.5 text-on-surface">
                    <span className="material-symbols-outlined text-sm text-on-surface-variant">
                      meeting_room
                    </span>
                    <span>
                      Моя аудитория: <strong className="font-bold">{room.name}</strong>
                    </span>
                  </div>
                )}
              </div>

              <div>
                <div className="flex justify-between text-xs text-on-surface-variant mb-1.5 font-medium">
                  <span>Отправлено</span>
                  <span className="font-bold text-on-surface">
                    {submittedCount} <span className="font-normal text-on-surface-variant">из {totalTeams}</span>
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/defenses/${event.id}/room/${room?.id || 'room-301'}`)}
                className="w-full py-3 rounded-xl bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer transition-colors shadow-xs"
              >
                ОТКРЫТЬ
              </button>
            </div>
          );
        })}
      </div>

      {closedEvents.length > 0 && (
        <div className="space-y-3 pt-2">
          <h2 className="text-xs font-bold uppercase text-on-surface-variant tracking-wider">
            ЗАКРЫТЫЕ
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {closedEvents.map((event) => (
              <div
                key={event.id}
                onClick={() => navigate(`/defenses/${event.id}/room/room-301`)}
                className="rounded-2xl border border-outline-variant bg-white p-5 shadow-xs space-y-3 hover:border-outline cursor-pointer transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base font-bold text-on-surface">{event.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[11px] font-semibold">
                    Только просмотр
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                  <span className="material-symbols-outlined text-sm">calendar_today</span>
                  <span>14 апреля · ауд. 303</span>
                </div>
                <p className="text-xs text-on-surface-variant">
                  Отправлено {event.scoredCount || 8} из {event.scoreTotal || 8}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
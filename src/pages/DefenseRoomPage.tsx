import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getRoomDetails, getAllEvaluations } from '../api/defensesMock';
import type { FacultyEventDetail, EventRoom } from '../types/event';
import type { TeamEvaluation } from '../types/defense';

export function DefenseRoomPage() {
  const { eventId, roomId } = useParams<{ eventId: string; roomId: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<FacultyEventDetail | null>(null);
  const [room, setRoom] = useState<EventRoom | null>(null);
  const [evaluations, setEvaluations] = useState<Record<string, TeamEvaluation>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  const loadData = () => {
    setIsLoading(true);
    setIsError(false);
    getRoomDetails(eventId || 'event-1', roomId)
      .then(({ event: ev, room: rm }) => {
        setEvent(ev);
        setRoom(rm);
        return getAllEvaluations();
      })
      .then((evals) => {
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
  }, [eventId, roomId]);

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="h-8 w-40 bg-surface-container rounded-lg animate-pulse" />
        <div className="rounded-2xl border border-outline-variant bg-white p-6 h-64 animate-pulse" />
      </div>
    );
  }

  if (isError || !event || !room) {
    return (
      <div className="max-w-md mx-auto py-12 space-y-4 text-center">
        <h1 className="text-2xl font-bold text-on-surface">{room?.name || 'Аудитория'}</h1>
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 text-left">
          <span className="material-symbols-outlined text-rose-600">error</span>
          <span>Не удалось загрузить список команд.</span>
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

  if (room.teams.length === 0) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-3">
        <h1 className="text-2xl font-bold text-on-surface">{room.name}</h1>
        <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
          В аудитории пока нет команд. Организатор ещё не составил порядок выступления.
        </p>
      </div>
    );
  }

  const isClosed = event.status === 'closed';
  const totalTeams = room.teams.length;
  const submittedCount = room.teams.filter((t) => evaluations[t.id]?.status === 'submitted').length;
  const absentCount = room.teams.filter((t) => evaluations[t.id]?.status === 'absent').length;
  const draftCount = room.teams.filter((t) => evaluations[t.id]?.status === 'draft').length;
  const nextUnratedTeam = room.teams.find(
    (t) => !evaluations[t.id] || evaluations[t.id].status === 'not_rated' || evaluations[t.id].status === 'draft'
  );
  const allCompleted = submittedCount + absentCount === totalTeams;
  const progressPercent = totalTeams > 0 ? (submittedCount / (totalTeams - absentCount || 1)) * 100 : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-1 text-xs text-on-surface-variant">
        <span onClick={() => navigate('/defenses')} className="cursor-pointer hover:underline">
          Мои предзащиты
        </span>
        <span>/</span>
        <span>{event.title}</span>
      </div>

      {isClosed && (
        <div className="p-3.5 rounded-2xl bg-surface-container-high border border-outline-variant text-on-surface text-xs flex items-center gap-2.5 font-medium">
          <span className="material-symbols-outlined text-base">lock</span>
          <span>Мероприятие закрыто. Оценки доступны только для просмотра.</span>
        </div>
      )}

      {allCompleted && !isClosed && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 font-medium">
          <span className="material-symbols-outlined text-emerald-600 text-base">check_circle</span>
          <span>Все команды оценены. Оценки можно менять, пока приём не закрыт.</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-on-surface tracking-tight">{room.name}</h1>
          <p className="text-xs text-on-surface-variant mt-1">
            20 октября · {totalTeams} команд в порядке выступления
          </p>
        </div>

        {!isClosed && nextUnratedTeam && (
          <button
            type="button"
            onClick={() => navigate(`/defenses/${event.id}/room/${room.id}/team/${nextUnratedTeam.id}`)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container shadow-xs cursor-pointer transition-colors"
          >
            ПРОДОЛЖИТЬ
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-2.5">
          {room.teams.map((team) => {
            const ev = evaluations[team.id];
            const status = ev?.status || 'not_rated';

            return (
              <div
                key={team.id}
                onClick={() => navigate(`/defenses/${event.id}/room/${room.id}/team/${team.id}`)}
                className="flex items-center justify-between p-4 rounded-2xl border border-outline-variant bg-white hover:border-outline cursor-pointer transition-all shadow-xs"
              >
                <div className="flex items-center gap-3.5 min-w-0 pr-2">
                  <div className="w-7 h-7 rounded-full bg-surface-container text-on-surface font-bold text-xs flex items-center justify-center shrink-0">
                    {team.order}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-on-surface truncate">{team.title}</p>
                    <div className="mt-1 flex items-center gap-2">
                      {status === 'submitted' && (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                          Отправлена
                        </span>
                      )}
                      {status === 'draft' && (
                        <span className="px-2 py-0.5 rounded-full bg-violet-50 text-violet-700 text-[10px] font-bold">
                          Черновик
                        </span>
                      )}
                      {status === 'absent' && (
                        <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[10px] font-bold">
                          Не явилась
                        </span>
                      )}
                      {status === 'not_rated' && (
                        <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant text-[10px] font-medium">
                          Не оценена
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-bold text-on-surface">
                    {status === 'submitted' || status === 'draft'
                      ? `${ev.totalScore} / 8`
                      : status === 'absent'
                      ? ''
                      : '— / 8'}
                  </span>
                  <span className="material-symbols-outlined text-on-surface-variant text-base">
                    chevron_right
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-xs font-medium">Отправлено</span>
              <span className="material-symbols-outlined text-base">checklist</span>
            </div>
            <div className="text-2xl font-black text-on-surface">
              {submittedCount}{' '}
              <span className="text-xs font-normal text-on-surface-variant">
                из {totalTeams - absentCount}
              </span>
            </div>
            <div className="h-1.5 rounded-full bg-surface-container overflow-hidden">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            {absentCount > 0 && (
              <p className="text-[11px] text-on-surface-variant">
                {absentCount} команда не явилась
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-xs space-y-2">
            <div className="flex items-center justify-between text-on-surface-variant">
              <span className="text-xs font-medium">Черновики</span>
              <span className="material-symbols-outlined text-base">edit_note</span>
            </div>
            <div className="text-2xl font-black text-on-surface">
              {draftCount}{' '}
              <span className="text-xs font-normal text-on-surface-variant">не отправлен</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getEventById,
  saveImportedRooms,
  addExpertToRoom,
  removeExpertFromRoom,
  setEventStatus,
  updateTeamStatus,
  moveTeamToRoom,
  removeTeamFromEvent,
  mockAvailableExperts,
} from '../api/eventsMock';
import type { FacultyEventDetail, EventRoom, TeamPerformanceStatus, EventTeam } from '../types/event';
import { ImportExcelModal } from '../components/events/ImportExcelModal';

const performanceStatusConfig: Record<TeamPerformanceStatus, { label: string; className: string }> = {
  completed: {
    label: 'Выступила',
    className: 'border border-emerald-400 bg-emerald-50 text-emerald-700',
  },
  absent: {
    label: 'Не явилась',
    className: 'border border-outline-variant bg-surface-container-high text-on-surface-variant',
  },
  in_progress: {
    label: 'Выступает',
    className: 'border border-violet-400 bg-violet-50 text-violet-700',
  },
  pending: {
    label: 'Ожидает',
    className: 'border border-outline-variant bg-white text-on-surface-variant',
  },
};

export function EventManagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<FacultyEventDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [expandedRooms, setExpandedRooms] = useState<Record<string, boolean>>({
    'room-301': true,
  });

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isStartScoringOpen, setIsStartScoringOpen] = useState(false);
  const [isCloseScoringOpen, setIsCloseScoringOpen] = useState(false);
  const [isReopenOpen, setIsReopenOpen] = useState(false);
  const [printRoom, setPrintRoom] = useState<EventRoom | null>(null);

  const [activeMenuTeam, setActiveMenuTeam] = useState<{ team: EventTeam; roomId: string } | null>(null);

  const [expertSearch, setExpertSearch] = useState<Record<string, string>>({});
  const [validationError, setValidationError] = useState<string | null>(null);
  const [problemRoomId, setProblemRoomId] = useState<string | null>(null);

  const loadData = () => {
    if (!id) return;
    getEventById(id).then((data) => {
      setEvent(data);
      if (data && data.rooms.length > 0) {
        setExpandedRooms({ [data.rooms[0].id]: true });
      }
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const toggleRoom = (roomId: string) => {
    setExpandedRooms((prev) => ({ ...prev, [roomId]: !prev[roomId] }));
  };

  const handleApplyImport = async (rooms: EventRoom[]) => {
    if (!event) return;
    const updated = await saveImportedRooms(event.id, rooms);
    setEvent(updated);
    setIsImportOpen(false);
    if (rooms.length > 0) {
      setExpandedRooms({ [rooms[0].id]: true });
    }
  };

  const handleAddExpert = async (roomId: string, expertId: string) => {
    if (!event) return;
    const exp = mockAvailableExperts.find((e) => e.id === expertId);
    if (!exp) return;

    const updated = await addExpertToRoom(event.id, roomId, {
      ...exp,
      scoredCount: 0,
      totalCount: event.rooms.find((r) => r.id === roomId)?.teams.length ?? 0,
    });
    setEvent(updated);
    setExpertSearch((prev) => ({ ...prev, [roomId]: '' }));
    if (problemRoomId === roomId) {
      setValidationError(null);
      setProblemRoomId(null);
    }
  };

  const handleRemoveExpert = async (roomId: string, expertId: string) => {
    if (!event) return;
    const updated = await removeExpertFromRoom(event.id, roomId, expertId);
    setEvent(updated);
  };

  const handleValidateAndOpenScoring = () => {
    if (!event) return;

    const emptyExpertRoom = event.rooms.find((r) => r.experts.length === 0);
    if (emptyExpertRoom) {
      setValidationError(`Нельзя открыть приём оценок: в ${emptyExpertRoom.name} нет экспертов`);
      setProblemRoomId(emptyExpertRoom.id);
      setExpandedRooms((prev) => ({ ...prev, [emptyExpertRoom.id]: true }));
      return;
    }

    const emptyTeamRoom = event.rooms.find((r) => r.teams.length === 0);
    if (emptyTeamRoom) {
      setValidationError(`Нельзя открыть приём оценок: в ${emptyTeamRoom.name} нет команд`);
      setProblemRoomId(emptyTeamRoom.id);
      setExpandedRooms((prev) => ({ ...prev, [emptyTeamRoom.id]: true }));
      return;
    }

    setValidationError(null);
    setProblemRoomId(null);
    setIsStartScoringOpen(true);
  };

  const handleConfirmStart = async () => {
    if (!event) return;
    const updated = await setEventStatus(event.id, 'scoring');
    setEvent(updated);
    setIsStartScoringOpen(false);
  };

  const handleConfirmClose = async () => {
    if (!event) return;
    const updated = await setEventStatus(event.id, 'closed');
    setEvent(updated);
    setIsCloseScoringOpen(false);
  };

  const handleConfirmReopen = async () => {
    if (!event) return;
    const updated = await setEventStatus(event.id, 'scoring');
    setEvent(updated);
    setIsReopenOpen(false);
  };

  const handleChangeTeamStatus = async (status: TeamPerformanceStatus) => {
    if (!event || !activeMenuTeam) return;
    const updated = await updateTeamStatus(event.id, activeMenuTeam.roomId, activeMenuTeam.team.id, status);
    setEvent(updated);
    setActiveMenuTeam(null);
  };

  const handleMoveTeam = async (targetRoomId: string) => {
    if (!event || !activeMenuTeam) return;
    const updated = await moveTeamToRoom(event.id, activeMenuTeam.roomId, targetRoomId, activeMenuTeam.team.id);
    setEvent(updated);
    setActiveMenuTeam(null);
  };

  const handleRemoveTeam = async () => {
    if (!event || !activeMenuTeam) return;
    const updated = await removeTeamFromEvent(event.id, activeMenuTeam.roomId, activeMenuTeam.team.id);
    setEvent(updated);
    setActiveMenuTeam(null);
  };

  if (isLoading) return <div className="p-8 text-on-surface-variant">Загрузка данных...</div>;
  if (!event) return <div className="p-8 text-rose-600">Мероприятие не найдено</div>;

  const totalProgress = event.scoreTotal > 0 ? (event.scoredCount / event.scoreTotal) * 100 : 0;
  const missingScores = Math.max(0, event.scoreTotal - event.scoredCount);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-1 text-xs text-on-surface-variant mb-1">
          <span onClick={() => navigate('/events')} className="cursor-pointer hover:underline">
            Мероприятия
          </span>
          <span>/</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-on-surface tracking-tight">
              {event.title}
            </h1>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                {event.kind === 'predefense' ? 'Предзащита' : 'Защита'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-sm">calendar_today</span>
                {new Date(`${event.date}T00:00:00`).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              {event.status === 'scoring' && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  Идёт оценка
                </span>
              )}
              {event.status === 'draft' && (
                <span className="px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold">
                  Черновик
                </span>
              )}
              {event.status === 'closed' && (
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-semibold">
                  Закрыто
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {event.status === 'draft' && (
              <>
                <button
                  type="button"
                  onClick={() => setIsImportOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-outline-variant text-xs font-bold tracking-wider uppercase text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">upload_file</span>
                  ИМПОРТ ИЗ EXCEL
                </button>
                <button
                  type="button"
                  onClick={handleValidateAndOpenScoring}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-success text-white text-xs font-bold tracking-wider uppercase hover:bg-primary-container shadow-sm cursor-pointer"
                >
                  ОТКРЫТЬ ПРИЁМ ОЦЕНОК
                </button>
              </>
            )}

            {event.status === 'scoring' && (
              <>
                <button
                  type="button"
                  onClick={() => navigate(`/events/${event.id}/results`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-outline-variant text-xs font-bold tracking-wider uppercase text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">leaderboard</span>
                  ИТОГИ
                </button>
                <button
                  type="button"
                  onClick={() => setIsCloseScoringOpen(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-success text-white text-xs font-bold tracking-wider uppercase hover:bg-primary-container shadow-sm cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">lock</span>
                  ЗАКРЫТЬ
                </button>
              </>
            )}

            {event.status === 'closed' && (
              <>
                <button
                  type="button"
                  onClick={() => navigate(`/events/${event.id}/results`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-outline-variant text-xs font-bold tracking-wider uppercase text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">leaderboard</span>
                  ИТОГИ
                </button>
                <button
                  type="button"
                  onClick={() => setIsReopenOpen(true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg border border-outline-variant text-xs font-bold tracking-wider uppercase text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  ВЕРНУТЬ В РАБОТУ
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant mb-2">
            <span className="text-xs font-medium">Аудиторий</span>
            <span className="material-symbols-outlined text-lg">meeting_room</span>
          </div>
          <span className="text-3xl font-bold text-on-surface">{event.roomCount}</span>
        </div>

        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant mb-2">
            <span className="text-xs font-medium">Команд</span>
            <span className="material-symbols-outlined text-lg">groups</span>
          </div>
          <span className="text-3xl font-bold text-on-surface">{event.teamCount}</span>
        </div>

        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant mb-2">
            <span className="text-xs font-medium">Оценки</span>
            <span className="material-symbols-outlined text-lg">checklist</span>
          </div>
          <div>
            <div className="text-2xl font-bold text-on-surface">
              {event.scoredCount}{' '}
              <span className="text-xs font-normal text-on-surface-variant">из {event.scoreTotal}</span>
            </div>
            <div className="h-1 rounded-full bg-surface-container mt-2 overflow-hidden">
              <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${totalProgress}%` }} />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-outline-variant bg-white p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-on-surface-variant mb-2">
            <span className="text-xs font-medium">Оценочный лист</span>
            <span className="material-symbols-outlined text-lg">assignment</span>
          </div>
          <div>
            <p className="text-sm font-bold text-on-surface leading-tight line-clamp-1">
              {event.scoresheetTitle}
            </p>
            <p className="text-xs text-on-surface-variant mt-0.5">
              {event.scoresheetCriteriaCount} критерия · макс. {event.scoresheetMaxScore}
            </p>
            <button
              type="button"
              onClick={() => navigate(`/scoresheets/${event.scoresheetId}`)}
              className="text-xs font-semibold text-emerald-700 hover:underline mt-2 inline-block cursor-pointer"
            >
              Открыть
            </button>
          </div>
        </div>
      </div>

      {validationError && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-rose-600 text-base">error</span>
            <span className="font-semibold">{validationError}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (problemRoomId) {
                const el = document.getElementById(`room-card-${problemRoomId}`);
                el?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="text-rose-700 underline font-semibold hover:text-rose-900 cursor-pointer"
          >
            Перейти к аудитории
          </button>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-on-surface">Аудитории</h2>
          <span className="text-xs text-on-surface-variant">Порядок команд меняется перетаскиванием</span>
        </div>

        <div className="space-y-4">
          {event.rooms.map((room) => {
            const isExpanded = !!expandedRooms[room.id];
            const hasNoExperts = room.experts.length === 0;
            const isProblem = problemRoomId === room.id;

            return (
              <div
                key={room.id}
                id={`room-card-${room.id}`}
                className={`rounded-2xl border bg-white transition-all overflow-hidden ${
                  isProblem || (event.status === 'draft' && hasNoExperts)
                    ? 'border-rose-400 ring-2 ring-rose-100 shadow-sm'
                    : 'border-outline-variant shadow-xs'
                }`}
              >
                <div
                  onClick={() => toggleRoom(room.id)}
                  className="p-4 sm:px-6 flex items-center justify-between gap-4 cursor-pointer hover:bg-surface-container-lowest transition-colors select-none"
                >
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="material-symbols-outlined text-on-surface-variant">
                      {isExpanded ? 'expand_less' : 'expand_more'}
                    </span>
                    <h3 className="text-base font-bold text-on-surface">{room.name}</h3>
                    <span className="text-xs text-on-surface-variant">
                      {room.teams.length} команд · {room.experts.length} эксперта · оценки {room.scoredCount} из {room.scoreTotal || 24}
                    </span>
                    {hasNoExperts && (
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
                        Нет экспертов
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPrintRoom(room);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-outline-variant text-xs font-semibold uppercase text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">print</span>
                    ПЕЧАТЬ БЛАНКА
                  </button>
                </div>

                {isExpanded && (
                  <div className="p-4 sm:p-6 border-t border-outline-variant grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-3">
                        Порядок выступления
                      </h4>
                      <div className="space-y-2">
                        {room.teams.map((team) => {
                          const badge = performanceStatusConfig[team.status] || performanceStatusConfig.pending;
                          return (
                            <div
                              key={team.id}
                              className="flex items-center justify-between p-3 rounded-xl border border-outline-variant bg-white hover:border-outline transition-colors"
                            >
                              <div className="flex items-center gap-3 min-w-0 pr-2">
                                <span className="material-symbols-outlined text-outline text-base cursor-grab">
                                  drag_indicator
                                </span>
                                <div className="w-6 h-6 rounded-full bg-surface-container text-on-surface-variant text-xs font-bold flex items-center justify-center shrink-0">
                                  {team.order}
                                </div>
                                <span className="text-xs font-medium text-on-surface truncate">
                                  {team.title}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.className}`}>
                                  {badge.label}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setActiveMenuTeam({ team, roomId: room.id })}
                                  className="text-on-surface-variant hover:text-on-surface p-1 rounded-md hover:bg-surface-container cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-base">more_vert</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-on-surface-variant uppercase tracking-wider mb-3">
                        Эксперты
                      </h4>

                      <div className="space-y-2 mb-4">
                        {room.experts.length === 0 ? (
                          <div className="p-4 rounded-xl border border-dashed border-rose-200 bg-rose-50/50 text-xs text-rose-600 font-medium">
                            В эту аудиторию пока не добавлен ни один эксперт
                          </div>
                        ) : (
                          room.experts.map((expert) => (
                            <div
                              key={expert.id}
                              className="flex items-center justify-between p-3 rounded-xl border border-outline-variant bg-white"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                                  {expert.initials}
                                </div>
                                <div>
                                  <p className="text-xs font-bold text-on-surface">{expert.fullName}</p>
                                  <p className="text-xs text-on-surface-variant">
                                    Отправлено {expert.scoredCount} из {expert.totalCount}
                                  </p>
                                </div>
                              </div>

                              {event.status === 'draft' && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveExpert(room.id, expert.id)}
                                  className="text-on-surface-variant hover:text-rose-600 cursor-pointer"
                                >
                                  <span className="material-symbols-outlined text-base">close</span>
                                </button>
                              )}
                            </div>
                          ))
                        )}
                      </div>

                      {event.status === 'draft' && (
                        <div className="space-y-2">
                          <div className="relative">
                            <span className="material-symbols-outlined absolute left-3 top-2.5 text-outline text-base">
                              search
                            </span>
                            <input
                              type="text"
                              placeholder="Найти эксперта по ФИО..."
                              value={expertSearch[room.id] || ''}
                              onChange={(e) =>
                                setExpertSearch((prev) => ({ ...prev, [room.id]: e.target.value }))
                              }
                              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-outline-variant bg-surface-container-lowest focus:outline-none focus:ring-1 focus:ring-primary focus:bg-white"
                            />
                          </div>

                          {expertSearch[room.id]?.trim() && (
                            <div className="rounded-xl border border-outline-variant bg-white shadow-lg overflow-hidden divide-y divide-outline-variant">
                              {mockAvailableExperts
                                .filter(
                                  (e) =>
                                    e.fullName
                                      .toLowerCase()
                                      .includes((expertSearch[room.id] || '').toLowerCase()) &&
                                    !room.experts.some((re) => re.id === e.id)
                                )
                                .map((cand) => (
                                  <div
                                    key={cand.id}
                                    className="p-2.5 flex items-center justify-between hover:bg-surface-container-lowest"
                                  >
                                    <div className="flex items-center gap-2.5">
                                      <div className="w-7 h-7 rounded-full bg-violet-600 text-white text-xs font-bold flex items-center justify-center">
                                        {cand.initials}
                                      </div>
                                      <div>
                                        <p className="text-xs font-bold text-on-surface">{cand.fullName}</p>
                                        <p className="text-xs text-on-surface-variant">{cand.department}</p>
                                      </div>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleAddExpert(room.id, cand.id)}
                                      className="px-3 py-1 rounded-md text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 cursor-pointer"
                                    >
                                      Добавить
                                    </button>
                                  </div>
                                ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {activeMenuTeam && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setActiveMenuTeam(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs text-on-surface-variant font-medium">Статус выступления</p>
              <h3 className="text-sm font-bold text-on-surface mt-0.5">{activeMenuTeam.team.title}</h3>
            </div>

            <div className="space-y-1.5 border-t border-b border-outline-variant py-3">
              {(
                [
                  ['pending', 'Ожидает'],
                  ['in_progress', 'Выступает'],
                  ['completed', 'Выступила'],
                  ['absent', 'Не явилась'],
                ] as const
              ).map(([statusKey, label]) => {
                const isSelected = activeMenuTeam.team.status === statusKey;
                return (
                  <button
                    key={statusKey}
                    type="button"
                    onClick={() => handleChangeTeamStatus(statusKey)}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-surface-container-lowest text-xs font-semibold cursor-pointer"
                  >
                    <span>{label}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-emerald-600 text-base">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider">
                Действия
              </p>
              <div className="flex flex-col gap-1">
                {event.rooms
                  .filter((r) => r.id !== activeMenuTeam.roomId)
                  .map((targetRoom) => (
                    <button
                      key={targetRoom.id}
                      type="button"
                      onClick={() => handleMoveTeam(targetRoom.id)}
                      className="text-left text-xs p-2 rounded-lg text-on-surface hover:bg-surface-container cursor-pointer flex items-center justify-between"
                    >
                      <span>Переместить в {targetRoom.name}</span>
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </button>
                  ))}
                <button
                  type="button"
                  onClick={handleRemoveTeam}
                  className="text-left text-xs p-2 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer flex items-center justify-between"
                >
                  <span>Убрать из мероприятия</span>
                  <span className="material-symbols-outlined text-sm">delete</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isStartScoringOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-on-surface">Открыть приём оценок?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Эксперты {event.rooms.length} аудиторий увидят мероприятие в «Мои предзащиты» и смогут ставить оценки.
            </p>
            <div className="p-3 rounded-xl bg-surface-container flex items-center gap-2 text-xs text-on-surface font-medium">
              <span className="material-symbols-outlined text-outline text-base">lock</span>
              <span>Лист «{event.scoresheetTitle}» будет заблокирован для изменений</span>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsStartScoringOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                ОТМЕНА
              </button>
              <button
                type="button"
                onClick={handleConfirmStart}
                className="px-5 py-2 rounded-lg bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer shadow-sm"
              >
                ОТКРЫТЬ ПРИЁМ
              </button>
            </div>
          </div>
        </div>
      )}

      {isCloseScoringOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-on-surface">Закрыть приём оценок?</h3>
            {missingScores > 0 && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-600 text-base">warning</span>
                <span>Не хватает {missingScores} оценок из {event.scoreTotal}</span>
              </div>
            )}
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Эксперты увидят формы только для чтения. Итоги станут окончательными.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsCloseScoringOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                ОТМЕНА
              </button>
              <button
                type="button"
                onClick={handleConfirmClose}
                className="px-5 py-2 rounded-lg bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer shadow-sm"
              >
                ЗАКРЫТЬ
              </button>
            </div>
          </div>
        </div>
      )}

      {isReopenOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-bold text-on-surface">Вернуть мероприятие в работу?</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Эксперты снова смогут менять оценки, а итоги станут предварительными.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsReopenOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                ОТМЕНА
              </button>
              <button
                type="button"
                onClick={handleConfirmReopen}
                className="px-5 py-2 rounded-lg bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer shadow-sm"
              >
                ВЕРНУТЬ В РАБОТУ
              </button>
            </div>
          </div>
        </div>
      )}

      {isImportOpen && (
        <ImportExcelModal onClose={() => setIsImportOpen(false)} onApply={handleApplyImport} />
      )}

      {printRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-3xl bg-white p-8 rounded-xl shadow-2xl text-black space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-black pb-4">
              <div>
                <h2 className="text-xl font-bold tracking-tight">{event.title}</h2>
                <p className="text-sm font-semibold mt-0.5">Бланк оценивания — {printRoom.name}</p>
                <p className="text-xs text-neutral-600 mt-1">
                  Дата: {event.date} | Оценочный лист: {event.scoresheetTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPrintRoom(null)}
                className="text-neutral-400 hover:text-black cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <table className="w-full border-collapse border border-black text-xs">
              <thead>
                <tr className="bg-neutral-100">
                  <th className="border border-black p-2 w-8">№</th>
                  <th className="border border-black p-2">Команда / Проект</th>
                  <th className="border border-black p-2 w-20 text-center">Крит. 1</th>
                  <th className="border border-black p-2 w-20 text-center">Крит. 2</th>
                  <th className="border border-black p-2 w-20 text-center">Крит. 3</th>
                  <th className="border border-black p-2 w-20 text-center">Крит. 4</th>
                  <th className="border border-black p-2 w-28 text-center">Подпись</th>
                </tr>
              </thead>
              <tbody>
                {printRoom.teams.map((t) => (
                  <tr key={t.id} className="h-10">
                    <td className="border border-black p-2 text-center font-bold">{t.order}</td>
                    <td className="border border-black p-2 font-medium">
                      {t.title} <span className="text-neutral-500 font-mono text-[10px]">({t.teamId})</span>
                    </td>
                    <td className="border border-black p-2"></td>
                    <td className="border border-black p-2"></td>
                    <td className="border border-black p-2"></td>
                    <td className="border border-black p-2"></td>
                    <td className="border border-black p-2"></td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-end gap-3 pt-4 border-t border-black">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">print</span>
                РАСПЕЧАТАТЬ НА ПРИНТЕРЕ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
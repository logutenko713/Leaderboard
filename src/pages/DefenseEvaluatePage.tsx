import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getRoomDetails,
  getTeamEvaluation,
  saveTeamDraft,
  submitTeamEvaluation,
  setTeamAbsent,
  mockCriteria,
} from '../api/defensesMock';
import type { FacultyEventDetail, EventRoom, EventTeam } from '../types/event';
import type { TeamEvaluation } from '../types/defense';

export function DefenseEvaluatePage() {
  const { eventId, roomId, teamId } = useParams<{
    eventId: string;
    roomId: string;
    teamId: string;
  }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<FacultyEventDetail | null>(null);
  const [room, setRoom] = useState<EventRoom | null>(null);
  const [team, setTeam] = useState<EventTeam | null>(null);
  const [evaluation, setEvaluation] = useState<TeamEvaluation | null>(null);

  const [isAbsentModalOpen, setIsAbsentModalOpen] = useState(false);
  const [missingCriteria, setMissingCriteria] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('saved');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!teamId) return;
    setIsLoading(true);
    getRoomDetails(eventId || 'event-1', roomId)
      .then(({ event: ev, room: rm }) => {
        setEvent(ev);
        setRoom(rm);
        const t = rm?.teams.find((item) => item.id === teamId) || null;
        setTeam(t);
        return getTeamEvaluation(teamId);
      })
      .then((ev) => {
        setEvaluation(ev);
        setMissingCriteria([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [eventId, roomId, teamId]);

  if (isLoading) {
    return <div className="max-w-4xl mx-auto p-8 text-on-surface-variant">Загрузка карточки команды...</div>;
  }

  if (!event || !room || !team || !evaluation) {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-3">
        <h2 className="text-xl font-bold text-on-surface">Команда не найдена</h2>
        <button
          type="button"
          onClick={() => navigate(`/defenses/${eventId}/room/${roomId}`)}
          className="text-xs text-primary underline cursor-pointer"
        >
          Вернуться к списку
        </button>
      </div>
    );
  }

  const isClosed = event.status === 'closed';
  const isAbsent = evaluation.status === 'absent';
  const isSubmitted = evaluation.status === 'submitted';
  const isDraft = evaluation.status === 'draft';
  const isNotRated = evaluation.status === 'not_rated';

  const currentScores = evaluation.scores || {};
  const currentTotal = Object.values(currentScores).reduce((acc, s) => acc + s, 0);

  const currentIndex = room.teams.findIndex((t) => t.id === team.id);
  const prevTeam = currentIndex > 0 ? room.teams[currentIndex - 1] : null;
  const nextTeam = currentIndex < room.teams.length - 1 ? room.teams[currentIndex + 1] : null;

  const handleScoreChange = (critId: string, score: number) => {
    if (isClosed || isAbsent) return;

    setSaveStatus('saving');
    const updatedScores = { ...currentScores, [critId]: score };
    setEvaluation((prev) => (prev ? { ...prev, scores: updatedScores } : prev));
    setMissingCriteria((prev) => prev.filter((id) => id !== critId));

    saveTeamDraft(team.id, updatedScores, evaluation.comment || '').then(() => {
      setSaveStatus('saved');
    });
  };

  const handleCommentChange = (text: string) => {
    if (isClosed || isAbsent) return;

    setSaveStatus('saving');
    setEvaluation((prev) => (prev ? { ...prev, comment: text } : prev));

    saveTeamDraft(team.id, currentScores, text).then(() => {
      setSaveStatus('saved');
    });
  };

  const handleConfirmAbsent = async () => {
    const updated = await setTeamAbsent(team.id, true);
    setEvaluation(updated);
    setIsAbsentModalOpen(false);
  };

  const handleRemoveAbsent = async () => {
    const updated = await setTeamAbsent(team.id, false);
    setEvaluation(updated);
  };

  const handleSubmitEvaluation = async () => {
    const missing = mockCriteria.filter((c) => currentScores[c.id] === undefined).map((c) => c.id);
    if (missing.length > 0) {
      setMissingCriteria(missing);
      const firstEl = document.getElementById(`crit-${missing[0]}`);
      firstEl?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const updated = await submitTeamEvaluation(team.id, currentScores, evaluation.comment || '');
    setEvaluation(updated);

    const toastText = isSubmitted
      ? 'Оценка обновлена'
      : `Оценка команды №${team.order} отправлена`;
    setToastMessage(toastText);

    setTimeout(() => {
      setToastMessage(null);
      if (nextTeam) {
        navigate(`/defenses/${event.id}/room/${room.id}/team/${nextTeam.id}`);
      } else {
        navigate(`/defenses/${event.id}/room/${room.id}`);
      }
    }, 600);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-24 lg:pb-12">
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 rounded-xl bg-neutral-900 text-white px-4 py-3 shadow-xl flex items-center gap-2 text-xs font-semibold">
          <span className="material-symbols-outlined text-emerald-400 text-base">check_circle</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <div>
        <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
          <button
            type="button"
            onClick={() => navigate(`/defenses/${event.id}/room/${room.id}`)}
            className="hover:underline cursor-pointer flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>{room.name}</span>
          </button>
          <span>/</span>
          <span>{team.order} из {room.teams.length}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              {team.title}
            </h1>
            <div className="mt-2">
              {!isClosed && !isAbsent && (
                <button
                  type="button"
                  onClick={() => setIsAbsentModalOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">person_off</span>
                  <span>Отметить: не явилась</span>
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAbsent && (
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-semibold">
                Не явилась
              </span>
            )}
            {isSubmitted && !isAbsent && (
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                Отправлена
              </span>
            )}
            {isDraft && !isAbsent && (
              <span className="px-3 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold">
                Черновик
              </span>
            )}
            {isNotRated && !isAbsent && (
              <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant text-xs font-medium">
                Не оценена
              </span>
            )}
          </div>
        </div>
      </div>

      {missingCriteria.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5 font-medium">
          <span className="material-symbols-outlined text-rose-600 text-base">error</span>
          <span>Оцените все критерии: пропущено {missingCriteria.length} из {mockCriteria.length}</span>
        </div>
      )}

      {isSubmitted && !isClosed && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 font-medium">
          <span className="material-symbols-outlined text-emerald-600 text-base">check_circle</span>
          <span>
            Оценка отправлена {evaluation.submittedAt || 'ранее'}. Изменения нужно отправить снова.
          </span>
        </div>
      )}

      {isClosed && (
        <div className="p-3.5 rounded-2xl bg-surface-container-high border border-outline-variant text-on-surface text-xs flex items-center gap-2.5 font-medium">
          <span className="material-symbols-outlined text-base">lock</span>
          <span>Мероприятие закрыто. Оценки доступны только для просмотра.</span>
        </div>
      )}

      {isAbsent ? (
        <div className="rounded-2xl border border-outline-variant bg-white p-8 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-surface-container text-on-surface-variant">
            <span className="material-symbols-outlined text-3xl">person_off</span>
          </div>
          <div>
            <h3 className="text-base font-bold text-on-surface">Команда отмечена как не явившаяся.</h3>
            <p className="text-xs text-on-surface-variant mt-1">Оценка не нужна.</p>
          </div>
          {!isClosed && (
            <button
              type="button"
              onClick={handleRemoveAbsent}
              className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
            >
              Снять отметку
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-4">
            {mockCriteria.map((crit) => {
              const selectedScore = currentScores[crit.id];
              const isMissing = missingCriteria.includes(crit.id);

              return (
                <div
                  key={crit.id}
                  id={`crit-${crit.id}`}
                  className={`rounded-2xl border bg-white p-5 shadow-xs space-y-3 transition-all ${
                    isMissing
                      ? 'border-rose-400 ring-2 ring-rose-100'
                      : 'border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-on-surface">{crit.title}</h3>
                    <span className="text-xs text-on-surface-variant font-medium">
                      макс. {crit.maxScore}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {crit.levels.map((lvl) => {
                      const isSelected = selectedScore === lvl.score;

                      return (
                        <button
                          key={lvl.score}
                          type="button"
                          disabled={isClosed}
                          onClick={() => handleScoreChange(crit.id, lvl.score)}
                          className={`py-3 px-2 rounded-xl border text-center transition-all cursor-pointer disabled:cursor-not-allowed ${
                            isSelected
                              ? 'bg-success text-white border-success shadow-xs font-bold'
                              : 'bg-white text-on-surface border-outline-variant hover:bg-surface-container-lowest'
                          }`}
                        >
                          <span className="text-base block">{lvl.score}</span>
                          <span
                            className={`text-[11px] block mt-0.5 truncate ${
                              isSelected ? 'text-white/90' : 'text-on-surface-variant'
                            }`}
                          >
                            {lvl.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {isMissing && (
                    <p className="text-[11px] font-semibold text-rose-600">
                      Выберите уровень, чтобы отправить
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="space-y-4 lg:sticky lg:top-6">
            <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-xs space-y-2">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="text-xs font-medium">Сумма баллов</span>
                <span className="material-symbols-outlined text-base">functions</span>
              </div>
              <div className="text-2xl font-black text-on-surface">
                {currentTotal}{' '}
                <span className="text-xs font-normal text-on-surface-variant">из 8</span>
              </div>
            </div>

            <div className="rounded-2xl border border-outline-variant bg-white p-5 shadow-xs space-y-2">
              <label className="text-xs font-bold text-on-surface block">
                Комментарий команде
              </label>
              <textarea
                rows={3}
                disabled={isClosed}
                value={evaluation.comment || ''}
                onChange={(e) => handleCommentChange(e.target.value)}
                placeholder="Что получилось, что доработать к защите"
                className="w-full text-xs p-3 rounded-xl border border-outline-variant focus:outline-none focus:ring-1 focus:ring-primary disabled:bg-surface-container-low"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs text-on-surface-variant px-1">
              <span className="material-symbols-outlined text-sm">
                {saveStatus === 'saving' ? 'sync' : 'cloud_done'}
              </span>
              <span>{saveStatus === 'saving' ? 'Сохранение...' : 'Сохранено'}</span>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                disabled={!prevTeam}
                onClick={() =>
                  prevTeam &&
                  navigate(`/defenses/${event.id}/room/${room.id}/team/${prevTeam.id}`)
                }
                className="p-3 rounded-xl border border-outline-variant bg-white text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">arrow_back</span>
              </button>

              {isClosed ? (
                <button
                  type="button"
                  onClick={() =>
                    nextTeam
                      ? navigate(`/defenses/${event.id}/room/${room.id}/team/${nextTeam.id}`)
                      : navigate(`/defenses/${event.id}/room/${room.id}`)
                  }
                  className="flex-1 py-3 rounded-xl border border-outline-variant bg-white text-xs font-bold uppercase tracking-wider text-on-surface hover:bg-surface-container cursor-pointer"
                >
                  СЛЕДУЮЩАЯ
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmitEvaluation}
                  className="flex-1 py-3.5 rounded-xl bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container shadow-xs cursor-pointer transition-colors"
                >
                  {isSubmitted ? 'ОТПРАВИТЬ СНОВА' : 'ОТПРАВИТЬ И ДАЛЕЕ'}
                </button>
              )}

              <button
                type="button"
                onClick={() => navigate(`/defenses/${event.id}/room/${room.id}`)}
                className="p-3 rounded-xl border border-outline-variant bg-white text-on-surface hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-base">format_list_numbered</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {isAbsent && (
        <div className="fixed bottom-4 left-4 right-4 max-w-md mx-auto z-40 bg-white p-3 rounded-2xl border border-outline-variant shadow-xl flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!prevTeam}
            onClick={() =>
              prevTeam && navigate(`/defenses/${event.id}/room/${room.id}/team/${prevTeam.id}`)
            }
            className="p-3 rounded-xl border border-outline-variant bg-white disabled:opacity-40"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
          </button>
          <button
            type="button"
            onClick={() =>
              nextTeam
                ? navigate(`/defenses/${event.id}/room/${room.id}/team/${nextTeam.id}`)
                : navigate(`/defenses/${event.id}/room/${room.id}`)
            }
            className="flex-1 py-3 rounded-xl bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer"
          >
            ДАЛЕЕ
          </button>
          <button
            type="button"
            onClick={() => navigate(`/defenses/${event.id}/room/${room.id}`)}
            className="p-3 rounded-xl border border-outline-variant bg-white"
          >
            <span className="material-symbols-outlined text-base">format_list_numbered</span>
          </button>
        </div>
      )}

      {isAbsentModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4"
          onClick={() => setIsAbsentModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-surface-container-high rounded-full mx-auto sm:hidden" />
            <h3 className="text-base font-bold text-on-surface">
              Отметить команду как не явившуюся?
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              «{team.title}». Оценка не понадобится, черновик сохранится. Отметку можно снять.
            </p>
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleConfirmAbsent}
                className="w-full py-3.5 rounded-xl bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container cursor-pointer"
              >
                ОТМЕТИТЬ
              </button>
              <button
                type="button"
                onClick={() => setIsAbsentModalOpen(false)}
                className="w-full py-3.5 rounded-xl border border-outline-variant text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                ОТМЕНА
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
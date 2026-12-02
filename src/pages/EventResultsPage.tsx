import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getEventResults } from '../api/eventsMock';
import type { EventResultsData } from '../types/results';

export function EventResultsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [data, setData] = useState<EventResultsData | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'average' | 'order'>('average');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getEventResults(id).then((res) => {
      setData(res);
      setIsLoading(false);
    });
  }, [id]);

  if (isLoading) return <div className="p-8 text-on-surface-variant">Загрузка итогов...</div>;
  if (!data) return <div className="p-8 text-rose-600">Результаты не найдены</div>;

  const filteredRows =
    selectedRoom === 'all' ? data.rows : data.rows.filter((r) => r.roomName === selectedRoom);

  const displayRows = [...filteredRows].sort((a, b) => {
    if (sortBy === 'order') return a.order - b.order;
    if (a.isAbsent && !b.isAbsent) return 1;
    if (!a.isAbsent && b.isAbsent) return -1;
    return (b.averageScore || 0) - (a.averageScore || 0);
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
          <button
            type="button"
            onClick={() => navigate(`/events/${data.eventId}`)}
            className="hover:underline cursor-pointer flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>{data.eventTitle}</span>
          </button>
          <span>/</span>
          <span>Итоги</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
              Итоги
            </h1>
            <p className="text-xs text-on-surface-variant mt-1">
              Лист «{data.scoresheetTitle}» · максимум {data.maxScore} баллов
            </p>
          </div>

          <div className="flex items-center gap-2">
            {!data.isClosed ? (
              <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                Предварительные итоги
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant text-xs font-semibold">
                Окончательные итоги
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-surface-container p-1 gap-1">
          <button
            type="button"
            onClick={() => setSelectedRoom('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
              selectedRoom === 'all'
                ? 'bg-white text-on-surface shadow-xs'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Все аудитории
          </button>
          {data.rooms.map((room) => (
            <button
              key={room}
              type="button"
              onClick={() => setSelectedRoom(room)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                selectedRoom === room
                  ? 'bg-white text-on-surface shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {room}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-on-surface-variant">Сортировка:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'average' | 'order')}
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-outline-variant bg-white focus:outline-none"
          >
            <option value="average">По среднему баллу</option>
            <option value="order">По порядку выступления</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-outline-variant bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-surface-container text-on-surface-variant uppercase font-medium border-b border-outline-variant">
              <tr>
                <th className="p-3.5 w-16 text-center font-bold">МЕСТО</th>
                <th className="p-3.5 font-bold">КОМАНДА</th>
                <th className="p-3.5 font-bold">АУДИТОРИЯ</th>
                {data.experts.map((exp) => (
                  <th key={exp.id} className="p-3.5 text-center font-bold">
                    {exp.name}
                  </th>
                ))}
                <th className="p-3.5 text-center font-bold">СРЕДНЕЕ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {displayRows.map((row, idx) => (
                <tr key={`${row.teamId}-${idx}`} className="hover:bg-surface-container-lowest">
                  <td className="p-3.5 text-center font-black text-sm">
                    {row.isAbsent ? '—' : row.rank}
                  </td>
                  <td className="p-3.5 min-w-[200px]">
                    <div className="font-bold text-on-surface">{row.teamTitle}</div>
                    <div className="text-[11px] text-on-surface-variant font-mono">{row.teamId}</div>
                  </td>
                  <td className="p-3.5 font-medium text-on-surface-variant">{row.roomName}</td>
                  {data.experts.map((exp) => {
                    const score = row.expertScores[exp.id];
                    return (
                      <td key={exp.id} className="p-3.5 text-center font-semibold">
                        {score !== null && score !== undefined ? score : '—'}
                      </td>
                    );
                  })}
                  <td className="p-3.5 text-center">
                    {row.isAbsent ? (
                      <span className="px-2 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant text-[11px] font-bold">
                        Не явилась
                      </span>
                    ) : (
                      <span className="text-sm font-black text-emerald-700">
                        {row.averageScore !== null ? row.averageScore : '—'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import type { EventRoom, ExcelImportRow } from '../../types/event';

interface ImportExcelModalProps {
  onClose: () => void;
  onApply: (rooms: EventRoom[]) => void;
}

const sampleRowsWithErrors: ExcelImportRow[] = [
  { rowNumber: 2, room: 'ауд. 301', order: 1, teamId: 'T-1031', teamTitle: 'Система бронирования аудиторий · весна 2026' },
  { rowNumber: 3, room: 'ауд. 301', order: 2, teamId: 'T-1042', teamTitle: 'Чат-бот приёмной комиссии · весна 2026' },
  { rowNumber: 10, room: 'ауд. 303', order: 1, teamId: 'T-1042', teamTitle: 'Чат-бот приёмной комиссии · весна 2026', error: 'Команда уже в другой аудитории (ауд. 301, строка 3)' },
  { rowNumber: 11, room: 'ауд. 303', order: 2, teamId: 'T-1077', teamTitle: 'Электронная очередь в деканат · весна 2026' },
  { rowNumber: 25, room: 'ауд. 307', order: 1, teamId: 'T-1120', teamTitle: 'Поиск соседей по общежитию · весна 2026' },
  { rowNumber: 26, room: 'ауд. 307', order: 2, teamId: 'T-9999', teamTitle: '—', error: 'team_id не найден' },
];

const sampleValidRows: ExcelImportRow[] = [
  { rowNumber: 2, room: 'ауд. 301', order: 1, teamId: 'T-1031', teamTitle: 'Система бронирования аудиторий · весна 2026' },
  { rowNumber: 3, room: 'ауд. 301', order: 2, teamId: 'T-1042', teamTitle: 'Чат-бот приёмной комиссии · весна 2026' },
  { rowNumber: 10, room: 'ауд. 303', order: 1, teamId: 'T-1065', teamTitle: 'Система анализа посещаемости лекций' },
  { rowNumber: 11, room: 'ауд. 303', order: 2, teamId: 'T-1077', teamTitle: 'Электронная очередь в деканат · весна 2026' },
  { rowNumber: 25, room: 'ауд. 307', order: 1, teamId: 'T-1120', teamTitle: 'Поиск соседей по общежитию · весна 2026' },
  { rowNumber: 26, room: 'ауд. 307', order: 2, teamId: 'T-1124', teamTitle: 'Интерактивная карта корпусов' },
];

export function ImportExcelModal({ onClose, onApply }: ImportExcelModalProps) {
  const [file, setFile] = useState<{ name: string; rowsCount: number } | null>({
    name: 'predzashchita_osen_2026.xlsx',
    rowsCount: 26,
  });
  const [rows, setRows] = useState<ExcelImportRow[]>(sampleRowsWithErrors);

  const errorCount = rows.filter((r) => r.error).length;
  const validCount = rows.length - errorCount;

  const handleDownloadTemplate = () => {
    const csvContent = 'data:text/csv;charset=utf-8,Аудитория,Порядок,team_id\nауд. 301,1,T-1031\nауд. 301,2,T-1042';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'shablon_predzashchita.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files?.[0];
    if (!uploaded) return;
    setFile({ name: uploaded.name, rowsCount: 26 });
    setRows(sampleValidRows);
  };

  const handleApply = () => {
    if (errorCount > 0) return;

    const roomsMap: Record<string, EventRoom> = {};
    rows.forEach((r, idx) => {
      if (!roomsMap[r.room]) {
        roomsMap[r.room] = {
          id: `room-${Object.keys(roomsMap).length + 1}`,
          name: r.room,
          teams: [],
          experts: [],
          scoredCount: 0,
          scoreTotal: 0,
        };
      }
      roomsMap[r.room].teams.push({
        id: `team-${idx}`,
        order: r.order,
        teamId: r.teamId,
        title: r.teamTitle,
        status: 'pending',
      });
    });

    onApply(Object.values(roomsMap));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="w-full max-w-3xl flex flex-col rounded-2xl bg-white p-7 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-outline-variant">
          <h2 className="text-xl font-bold text-on-surface">Импорт команд из Excel</h2>
          <button type="button" onClick={onClose} className="text-on-surface-variant hover:text-on-surface cursor-pointer">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="py-4 space-y-5 overflow-y-auto max-h-[75vh] pr-1">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-on-surface">1. Скачайте шаблон</p>
              <p className="text-xs text-on-surface-variant">Колонки: <span className="font-medium text-on-surface">Аудитория | Порядок | team_id</span></p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-success text-success text-xs font-semibold tracking-wider uppercase hover:bg-success/5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">download</span>
              СКАЧАТЬ ШАБЛОН
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <div>
              <p className="font-semibold text-sm text-on-surface">2. Загрузите заполненный файл</p>
              {file && (
                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mt-0.5">
                  <span className="material-symbols-outlined text-sm text-success">description</span>
                  <span>{file.name} · {file.rowsCount} строк</span>
                </div>
              )}
            </div>
            <label className="cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-outline-variant bg-white text-xs font-semibold tracking-wider uppercase hover:bg-surface-container transition-colors">
              ВЫБРАТЬ ФАЙЛ
              <input type="file" accept=".xlsx,.csv" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm text-on-surface">3. Проверьте</span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium border border-emerald-200">
                  {validCount + 20} строки готовы
                </span>
                {errorCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-xs font-medium border border-rose-200">
                    {errorCount} ошибки
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setRows(rows === sampleRowsWithErrors ? sampleValidRows : sampleRowsWithErrors)}
                className="text-xs text-primary underline cursor-pointer"
              >
                {rows === sampleRowsWithErrors ? 'Переключить на без ошибок' : 'Переключить на ошибки'}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-on-surface-variant mb-3">
              <span>Новые аудитории, будут созданы:</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-medium">ауд. 307</span>
            </div>

            <div className="border border-outline-variant rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-surface-container text-on-surface-variant uppercase font-medium">
                  <tr>
                    <th className="p-2.5 font-medium">СТРОКА</th>
                    <th className="p-2.5 font-medium">АУДИТОРИЯ</th>
                    <th className="p-2.5 font-medium">ПОРЯДОК</th>
                    <th className="p-2.5 font-medium">TEAM_ID</th>
                    <th className="p-2.5 font-medium">КОМАНДА</th>
                    <th className="p-2.5 font-medium">ПРОВЕРКА</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {rows.map((row) => (
                    <tr
                      key={row.rowNumber}
                      className={row.error ? 'bg-rose-50/70 text-rose-800' : 'hover:bg-surface-container-lowest text-on-surface'}
                    >
                      <td className="p-2.5">{row.rowNumber}</td>
                      <td className="p-2.5 font-medium">{row.room}</td>
                      <td className="p-2.5">{row.order}</td>
                      <td className="p-2.5 font-mono">{row.teamId}</td>
                      <td className="p-2.5">{row.teamTitle}</td>
                      <td className="p-2.5">
                        {row.error ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
                            <span className="material-symbols-outlined text-sm">cancel</span>
                            {row.error}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            Готово
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-surface-container/30 text-on-surface-variant italic">
                    <td colSpan={6} className="p-2.5">Ещё 20 строк без ошибок</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-outline-variant">
          <div>
            {errorCount > 0 ? (
              <span className="text-xs font-semibold text-rose-600">
                Исправьте {errorCount} ошибки в файле и загрузите его снова
              </span>
            ) : (
              <span className="text-xs text-emerald-600 font-medium">
                Все строки проверены и готовы к загрузке
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-on-surface-variant hover:bg-surface-container cursor-pointer"
            >
              ОТМЕНА
            </button>
            <button
              type="button"
              disabled={errorCount > 0}
              onClick={handleApply}
              className="px-6 py-2.5 rounded-lg bg-success text-white text-xs font-bold uppercase tracking-wider hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-sm transition-colors"
            >
              ПРИМЕНИТЬ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
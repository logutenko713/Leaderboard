import { useEffect, useState } from 'react';
import type { EventKind } from '../../types/event';
import type { Scoresheet } from '../../types/scoresheet';

interface CreateEventDialogProps {
  sheets: Scoresheet[];
  onCancel: () => void;
  onCreate: (input: {
    title: string;
    kind: EventKind;
    date: string;
    scoresheetId: string;
    scoresheetTitle: string;
  }) => void;
}

export function CreateEventDialog({ sheets, onCancel, onCreate }: CreateEventDialogProps) {
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<EventKind>('predefense');
  const [date, setDate] = useState('');
  const [scoresheetId, setScoresheetId] = useState(sheets[0]?.id ?? '');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const selected = sheets.find((sheet) => sheet.id === scoresheetId);
  const canCreate = title.trim() !== '' && date !== '' && selected !== undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    onCreate({
      title,
      kind,
      date,
      scoresheetId: selected.id,
      scoresheetTitle: selected.title,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4"
      onClick={onCancel}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-event-title"
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="create-event-title" className="text-headline-md text-on-surface">
            Новое мероприятие
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Закрыть"
            className="text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-label-sm text-on-surface-variant">Название</span>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-label-sm text-on-surface-variant">Тип</span>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ['predefense', 'Предзащита'],
                ['defense', 'Защита'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setKind(value)}
                className={`px-3 py-2 rounded border text-label-md cursor-pointer ${
                  kind === value
                    ? 'border-success bg-primary-container/10 text-on-primary-container'
                    : 'border-outline-variant text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-label-sm text-on-surface-variant">Дата</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-outline-variant rounded px-3 py-2 text-body-md focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-label-sm text-on-surface-variant">Оценочный лист</span>
          <select
            value={scoresheetId}
            onChange={(e) => setScoresheetId(e.target.value)}
            className="border border-outline-variant rounded px-3 py-2 text-body-md bg-white focus:outline-none focus:ring-1 focus:ring-primary"
          >
            {sheets.map((sheet) => (
              <option key={sheet.id} value={sheet.id}>
                {sheet.title}
              </option>
            ))}
          </select>
        </label>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded border border-outline-variant text-label-md uppercase tracking-wider text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={!canCreate}
            className="px-4 py-2 rounded bg-success text-white text-label-md uppercase tracking-wider hover:bg-primary-container transition-colors cursor-pointer disabled:opacity-60"
          >
            Создать
          </button>
        </div>
      </form>
    </div>
  );
}
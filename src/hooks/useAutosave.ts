import { useCallback, useEffect, useRef, useState } from 'react';

export type SaveStatus = 'saved' | 'saving';

const SAVE_DELAY_MS = 800;

export function useAutosave<T>(
  value: T,
  onSave?: (value: T) => void | Promise<void>,
): { status: SaveStatus; flush: () => Promise<void> } {
  const [status, setStatus] = useState<SaveStatus>('saved');
  const previous = useRef(value);
  const latest = useRef(value);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = useRef(onSave);

  onSaveRef.current = onSave;
  latest.current = value;

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    if (!dirty.current || !onSaveRef.current) {
      dirty.current = false;
      setStatus('saved');
      return;
    }

    const snapshot = latest.current;
    setStatus('saving');
    try {
      await onSaveRef.current(snapshot);
    } finally {
      if (latest.current === snapshot) {
        dirty.current = false;
        previous.current = snapshot;
        setStatus('saved');
      }
    }
  }, []);

  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    dirty.current = true;

    setStatus('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      void flush();
    }, SAVE_DELAY_MS);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [value, flush]);

  return { status, flush };
}
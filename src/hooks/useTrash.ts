import { useEffect, useState } from 'react';

const STORAGE_KEY = 'year-in-pages:bin';

function load(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/**
 * Ids of the books in the bin. Binned books stay in the database until the bin
 * is emptied, so the list is kept in this browser only.
 */
export function useTrash() {
  const [ids, setIds] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage is blocked or full: the bin still works until the page closes.
    }
  }, [ids]);

  return {
    has: (id: string) => ids.includes(id),
    add: (id: string) => setIds((prev) => (prev.includes(id) ? prev : [...prev, id])),
    remove: (gone: string[]) => setIds((prev) => prev.filter((id) => !gone.includes(id))),
  };
}

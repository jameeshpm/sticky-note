import { BoardState } from '../types';

const STORAGE_KEY = 'sticky-notes';

export const saveToStorage = (state: BoardState) => {
  const persistedState: BoardState = {
    ...state,
    trashActive: false
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(persistedState));
};

export const loadFromStorage = (): BoardState | null => {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) {
    return null;
  }

  try {
    const parsed = JSON.parse(data) as Partial<BoardState>;
    if (!parsed || !Array.isArray(parsed.notes)) {
      return null;
    }

    const maxZIndex = parsed.notes.reduce((max, note) => {
      return typeof note.zIndex === 'number' ? Math.max(max, note.zIndex) : max;
    }, 0);

    return {
      notes: parsed.notes,
      trashActive: false,
      maxZIndex
    };
  } catch {
    return null;
  }
};
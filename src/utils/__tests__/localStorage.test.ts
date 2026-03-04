import { saveToStorage, loadFromStorage } from '../localStorage';
import { BoardState, Note } from '../../types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    }
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
});

describe('localStorage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('saveToStorage', () => {
    it('should save state to localStorage', () => {
      const state: BoardState = {
        notes: [
          {
            id: '1',
            position: { x: 100, y: 200 },
            size: { width: 200, height: 200 },
            content: 'Test note',
            color: '#FFE68F',
            zIndex: 1
          }
        ],
        trashActive: true,
        maxZIndex: 1
      };

      saveToStorage(state);

      const saved = localStorage.getItem('sticky-notes');
      expect(saved).toBeTruthy();
      
      const parsed = JSON.parse(saved!);
      expect(parsed.notes).toHaveLength(1);
      expect(parsed.trashActive).toBe(false); // Should be reset to false
    });

    it('should reset trashActive to false when saving', () => {
      const state: BoardState = {
        notes: [],
        trashActive: true,
        maxZIndex: 0
      };

      saveToStorage(state);

      const saved = localStorage.getItem('sticky-notes');
      const parsed = JSON.parse(saved!);
      expect(parsed.trashActive).toBe(false);
    });

    it('should save multiple notes', () => {
      const state: BoardState = {
        notes: [
          {
            id: '1',
            position: { x: 0, y: 0 },
            size: { width: 200, height: 200 },
            content: 'Note 1',
            color: '#FFE68F',
            zIndex: 1
          },
          {
            id: '2',
            position: { x: 100, y: 100 },
            size: { width: 200, height: 200 },
            content: 'Note 2',
            color: '#FFB3BA',
            zIndex: 2
          }
        ],
        trashActive: false,
        maxZIndex: 2
      };

      saveToStorage(state);

      const saved = localStorage.getItem('sticky-notes');
      const parsed = JSON.parse(saved!);
      expect(parsed.notes).toHaveLength(2);
    });
  });

  describe('loadFromStorage', () => {
    it('should return null when localStorage is empty', () => {
      const result = loadFromStorage();
      expect(result).toBeNull();
    });

    it('should load state from localStorage', () => {
      const state: BoardState = {
        notes: [
          {
            id: '1',
            position: { x: 100, y: 200 },
            size: { width: 200, height: 200 },
            content: 'Test note',
            color: '#FFE68F',
            zIndex: 1
          }
        ],
        trashActive: false,
        maxZIndex: 1
      };

      saveToStorage(state);
      const loaded = loadFromStorage();

      expect(loaded).toBeTruthy();
      expect(loaded!.notes).toHaveLength(1);
      expect(loaded!.notes[0].id).toBe('1');
      expect(loaded!.notes[0].content).toBe('Test note');
      expect(loaded!.trashActive).toBe(false);
    });

    it('should return null for invalid JSON', () => {
      localStorage.setItem('sticky-notes', 'invalid json');
      const result = loadFromStorage();
      expect(result).toBeNull();
    });

    it('should return null when data is not an object', () => {
      localStorage.setItem('sticky-notes', '"string"');
      const result = loadFromStorage();
      expect(result).toBeNull();
    });

    it('should return null when notes is not an array', () => {
      localStorage.setItem('sticky-notes', JSON.stringify({ notes: 'not an array' }));
      const result = loadFromStorage();
      expect(result).toBeNull();
    });

    it('should calculate maxZIndex from loaded notes', () => {
      const state: BoardState = {
        notes: [
          {
            id: '1',
            position: { x: 0, y: 0 },
            size: { width: 200, height: 200 },
            content: 'Note 1',
            color: '#FFE68F',
            zIndex: 5
          },
          {
            id: '2',
            position: { x: 100, y: 100 },
            size: { width: 200, height: 200 },
            content: 'Note 2',
            color: '#FFB3BA',
            zIndex: 10
          },
          {
            id: '3',
            position: { x: 200, y: 200 },
            size: { width: 200, height: 200 },
            content: 'Note 3',
            color: '#BAFFC9',
            zIndex: 3
          }
        ],
        trashActive: false,
        maxZIndex: 0
      };

      localStorage.setItem('sticky-notes', JSON.stringify(state));
      const loaded = loadFromStorage();

      expect(loaded!.maxZIndex).toBe(10);
    });

    it('should handle notes with non-numeric zIndex', () => {
      const invalidState = {
        notes: [
          {
            id: '1',
            position: { x: 0, y: 0 },
            size: { width: 200, height: 200 },
            content: 'Note 1',
            color: '#FFE68F',
            zIndex: 5
          },
          {
            id: '2',
            position: { x: 100, y: 100 },
            size: { width: 200, height: 200 },
            content: 'Note 2',
            color: '#FFB3BA',
            zIndex: 'invalid' as any
          }
        ]
      };

      localStorage.setItem('sticky-notes', JSON.stringify(invalidState));
      const loaded = loadFromStorage();

      expect(loaded!.maxZIndex).toBe(5);
    });

    it('should reset trashActive to false when loading', () => {
      const state: BoardState = {
        notes: [],
        trashActive: true,
        maxZIndex: 0
      };

      localStorage.setItem('sticky-notes', JSON.stringify(state));
      const loaded = loadFromStorage();

      expect(loaded!.trashActive).toBe(false);
    });
  });
});

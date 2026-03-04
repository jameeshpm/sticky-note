import { boardReducer, initialState } from '../boardReducer';
import { Note, BoardState } from '../../types';

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => {
      return 'test-uuid-' + Math.random().toString(36).substr(2, 9);
    }
  }
});

describe('boardReducer', () => {
  it('should return initial state', () => {
    expect(boardReducer(undefined, { type: 'SET_TRASH_ACTIVE' as any, payload: false })).toEqual(initialState);
  });

  describe('CREATE_NOTE', () => {
    it('should create a new note with default values', () => {
      const action = {
        type: 'CREATE_NOTE' as const,
        payload: { position: { x: 50, y: 100 } }
      };
      const state = boardReducer(initialState, action);

      expect(state.notes).toHaveLength(1);
      expect(state.notes[0]).toMatchObject({
        position: { x: 50, y: 100 },
        size: { width: 200, height: 200 },
        content: 'Double click to edit',
        zIndex: 1
      });
      expect(state.notes[0].id).toBeDefined();
      expect(state.maxZIndex).toBe(1);
    });

    it('should create a note with custom values', () => {
      const action = {
        type: 'CREATE_NOTE' as const,
        payload: {
          position: { x: 100, y: 200 },
          size: { width: 300, height: 150 },
          content: 'Custom content',
          color: '#FF0000'
        }
      };
      const state = boardReducer(initialState, action);

      expect(state.notes[0]).toMatchObject({
        position: { x: 100, y: 200 },
        size: { width: 300, height: 150 },
        content: 'Custom content',
        color: '#FF0000'
      });
    });

    it('should increment maxZIndex for each new note', () => {
      let state = initialState;
      state = boardReducer(state, { type: 'CREATE_NOTE', payload: { position: { x: 0, y: 0 } } });
      expect(state.maxZIndex).toBe(1);
      
      state = boardReducer(state, { type: 'CREATE_NOTE', payload: { position: { x: 0, y: 0 } } });
      expect(state.maxZIndex).toBe(2);
      
      state = boardReducer(state, { type: 'CREATE_NOTE', payload: { position: { x: 0, y: 0 } } });
      expect(state.maxZIndex).toBe(3);
    });
  });

  describe('UPDATE_NOTE', () => {
    let state: BoardState;
    let noteId: string;

    beforeEach(() => {
      state = boardReducer(initialState, {
        type: 'CREATE_NOTE',
        payload: { position: { x: 0, y: 0 } }
      });
      noteId = state.notes[0].id;
    });

    it('should update note content', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: { id: noteId, updates: { content: 'Updated content' } }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].content).toBe('Updated content');
      expect(newState.notes).toHaveLength(1);
    });

    it('should update note position', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: { id: noteId, updates: { position: { x: 100, y: 200 } } }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].position).toEqual({ x: 100, y: 200 });
    });

    it('should update note size', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: { id: noteId, updates: { size: { width: 250, height: 300 } } }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].size).toEqual({ width: 250, height: 300 });
    });

    it('should update note color', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: { id: noteId, updates: { color: '#FF0000' } }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].color).toBe('#FF0000');
    });

    it('should not update non-existent note', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: { id: 'non-existent-id', updates: { content: 'Updated' } }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].content).toBe('Double click to edit');
    });

    it('should update multiple properties at once', () => {
      const action = {
        type: 'UPDATE_NOTE' as const,
        payload: {
          id: noteId,
          updates: {
            content: 'New content',
            position: { x: 50, y: 75 },
            color: '#00FF00'
          }
        }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0]).toMatchObject({
        content: 'New content',
        position: { x: 50, y: 75 },
        color: '#00FF00'
      });
    });
  });

  describe('DELETE_NOTE', () => {
    let state: BoardState;
    let noteId: string;

    beforeEach(() => {
      state = boardReducer(initialState, {
        type: 'CREATE_NOTE',
        payload: { position: { x: 0, y: 0 } }
      });
      noteId = state.notes[0].id;
    });

    it('should delete a note by id', () => {
      const action = {
        type: 'DELETE_NOTE' as const,
        payload: { id: noteId }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes).toHaveLength(0);
    });

    it('should not delete non-existent note', () => {
      const action = {
        type: 'DELETE_NOTE' as const,
        payload: { id: 'non-existent-id' }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes).toHaveLength(1);
    });

    it('should delete correct note when multiple notes exist', () => {
      state = boardReducer(state, {
        type: 'CREATE_NOTE',
        payload: { position: { x: 0, y: 0 } }
      });
      const secondNoteId = state.notes[1].id;

      const action = {
        type: 'DELETE_NOTE' as const,
        payload: { id: noteId }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes).toHaveLength(1);
      expect(newState.notes[0].id).toBe(secondNoteId);
    });
  });

  describe('REORDER_NOTE', () => {
    let state: BoardState;
    let noteId1: string;
    let noteId2: string;

    beforeEach(() => {
      state = boardReducer(initialState, {
        type: 'CREATE_NOTE',
        payload: { position: { x: 0, y: 0 } }
      });
      noteId1 = state.notes[0].id;
      const initialZIndex = state.notes[0].zIndex;

      state = boardReducer(state, {
        type: 'CREATE_NOTE',
        payload: { position: { x: 0, y: 0 } }
      });
      noteId2 = state.notes[1].id;
    });

    it('should bring note to front by incrementing zIndex', () => {
      const initialZIndex = state.notes[0].zIndex;
      const action = {
        type: 'REORDER_NOTE' as const,
        payload: { id: noteId1 }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes[0].zIndex).toBeGreaterThan(initialZIndex);
      expect(newState.maxZIndex).toBeGreaterThan(state.maxZIndex);
    });

    it('should increment maxZIndex when reordering', () => {
      const initialMaxZIndex = state.maxZIndex;
      const action = {
        type: 'REORDER_NOTE' as const,
        payload: { id: noteId2 }
      };
      const newState = boardReducer(state, action);

      expect(newState.maxZIndex).toBe(initialMaxZIndex + 1);
      expect(newState.notes.find(n => n.id === noteId2)?.zIndex).toBe(initialMaxZIndex + 1);
    });

    it('should not affect other notes when reordering', () => {
      const initialZIndex2 = state.notes[1].zIndex;
      const action = {
        type: 'REORDER_NOTE' as const,
        payload: { id: noteId1 }
      };
      const newState = boardReducer(state, action);

      expect(newState.notes.find(n => n.id === noteId2)?.zIndex).toBe(initialZIndex2);
    });
  });

  describe('SET_TRASH_ACTIVE', () => {
    it('should set trashActive to true', () => {
      const action = {
        type: 'SET_TRASH_ACTIVE' as const,
        payload: true
      };
      const newState = boardReducer(initialState, action);

      expect(newState.trashActive).toBe(true);
    });

    it('should set trashActive to false', () => {
      const stateWithTrashActive = { ...initialState, trashActive: true };
      const action = {
        type: 'SET_TRASH_ACTIVE' as const,
        payload: false
      };
      const newState = boardReducer(stateWithTrashActive, action);

      expect(newState.trashActive).toBe(false);
    });
  });

  describe('unknown action', () => {
    it('should return state unchanged for unknown action', () => {
      const action = { type: 'UNKNOWN_ACTION' as any, payload: {} };
      const newState = boardReducer(initialState, action);

      expect(newState).toEqual(initialState);
    });
  });
});

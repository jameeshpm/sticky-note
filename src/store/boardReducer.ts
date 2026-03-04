import { BoardState, Note } from '../types';

const NOTE_COLORS = ['#FFE68F', '#FFB3BA', '#BAFFC9', '#BAE1FF', '#E4C1F9', '#FFD6A5'];

type Action =
  | { type: 'CREATE_NOTE'; payload: Partial<Note> }
  | { type: 'UPDATE_NOTE'; payload: { id: string; updates: Partial<Note> } }
  | { type: 'DELETE_NOTE'; payload: { id: string } }
  | { type: 'REORDER_NOTE'; payload: { id: string } }
  | { type: 'SET_TRASH_ACTIVE'; payload: boolean };

export const initialState: BoardState = {
  notes: [],
  trashActive: false,
  maxZIndex: 0
};

export function boardReducer(state: BoardState | undefined, action: Action): BoardState {
  if (!state) {
    state = initialState;
  }
  switch (action.type) {
    case 'CREATE_NOTE': {
      const newNote: Note = {
        id: crypto.randomUUID(),
        position: { x: 100, y: 100 },
        size: { width: 200, height: 200 },
        content: 'Double click to edit',
        color: NOTE_COLORS[state.notes.length % NOTE_COLORS.length],
        zIndex: state.maxZIndex + 1,
        ...action.payload
      };
      return {
        ...state,
        notes: [...state.notes, newNote],
        maxZIndex: state.maxZIndex + 1
      };
    }

    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map(note =>
          note.id === action.payload.id
            ? { ...note, ...action.payload.updates }
            : note
        )
      };

    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter(note => note.id !== action.payload.id)
      };

    case 'REORDER_NOTE': {
      const newZIndex = state.maxZIndex + 1;
      return {
        ...state,
        notes: state.notes.map(note =>
          note.id === action.payload.id
            ? { ...note, zIndex: newZIndex }
            : note
        ),
        maxZIndex: newZIndex
      };
    }

    case 'SET_TRASH_ACTIVE':
      return {
        ...state,
        trashActive: action.payload
      };

    default:
      return state;
  }
}
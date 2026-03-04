import React, { useReducer, useCallback, useEffect } from 'react';
import { Note as NoteType } from '../types';
import { boardReducer, initialState } from '../store/boardReducer';
import { loadFromStorage, saveToStorage } from '../utils/localStorage';
import { Note } from './Note';
import { TrashZone } from './TrashZone';
import './Board.css';

export const Board: React.FC = () => {


  const [state, dispatch] = useReducer(
    boardReducer,
    initialState,
    () => loadFromStorage() ?? initialState
  );

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const createNote = useCallback(
    (position: { x: number; y: number }) => {
      dispatch({
        type: 'CREATE_NOTE',
        payload: { position }
      });
    },
    [dispatch]
  );

  const updateNote = useCallback(
    (id: string, updates: Partial<NoteType>) => {
      dispatch({ type: 'UPDATE_NOTE', payload: { id, updates } });
    },
    [dispatch]
  );

  const deleteNote = useCallback(
    (id: string) => {
      dispatch({ type: 'DELETE_NOTE', payload: { id } });
    },
    [dispatch]
  );

  const bringToFront = useCallback(
    (id: string) => {
      dispatch({ type: 'REORDER_NOTE', payload: { id } });
    },
    [dispatch]
  );

  const setTrashActive = useCallback(
    (active: boolean) => {
      dispatch({ type: 'SET_TRASH_ACTIVE', payload: active });
    },
    [dispatch]
  );

  const handleBoardClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      createNote({ x: e.clientX - 100, y: e.clientY - 50 });
    }
  };



  return (
    <div className="board" onClick={handleBoardClick}>
      {state.notes.map(note => (
        <Note
          key={note.id}
          note={note}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onBringToFront={bringToFront}
          trashActive={state.trashActive}
          setTrashActive={setTrashActive}
        />
      ))}
      <TrashZone active={state.trashActive} />
    </div>
  );
};
import { useState, useRef, useEffect } from 'react';
import { Note, DragState } from '../types';

interface UseDragProps {
  note: Note;
  onDragStart: (noteId: string, e: React.MouseEvent) => void;
  onDragMove: (noteId: string, deltaX: number, deltaY: number) => void;
  onDragEnd: () => void;
}

export function useDrag({ note, onDragStart, onDragMove, onDragEnd }: UseDragProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStartPos.current = { x: e.clientX, y: e.clientY };
    onDragStart(note.id, e);
  };

  

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const deltaX = e.clientX - dragStartPos.current.x;
      const deltaY = e.clientY - dragStartPos.current.y;

      dragStartPos.current = { x: e.clientX, y: e.clientY };
      onDragMove(note.id, deltaX, deltaY);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      onDragEnd();
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, note.id, onDragMove, onDragEnd]);

  return {
    isDragging,
    dragHandlers: {
      onMouseDown: handleMouseDown
    }
  };
}
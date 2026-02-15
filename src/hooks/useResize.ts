import { useState, useRef, useEffect } from 'react';
import { Note } from '../types';

interface UseResizeProps {
  note: Note;
  onResize: (noteId: string, width: number, height: number) => void;
}

export function useResize({ note, onResize }: UseResizeProps) {
  const [isResizing, setIsResizing] = useState(false);
  const startMouse = useRef({ x: 0, y: 0 });
  const startSize = useRef({ width: 0, height: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    startMouse.current = { x: e.clientX, y: e.clientY };
    startSize.current = { width: note.size.width, height: note.size.height };
  };

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const deltaX = e.clientX - startMouse.current.x;
      const deltaY = e.clientY - startMouse.current.y;

      const minWidth = 100;
      const minHeight = 60;

      const newWidth = Math.max(minWidth, startSize.current.width + deltaX);
      const newHeight = Math.max(minHeight, startSize.current.height + deltaY);

      onResize(note.id, newWidth, newHeight);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, note.id, onResize]);

  return {
    isResizing,
    resizeHandlers: {
      onMouseDown: handleMouseDown
    }
  };
}

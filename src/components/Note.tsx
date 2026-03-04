import React, { useEffect, useState, useRef, memo } from 'react';
import { Note as NoteType } from '../types';
import { useDrag } from '../hooks/useDrag';
import { useResize } from '../hooks/useResize';
import './Note.css';

interface NoteProps {
  note: NoteType;
  onUpdate: (id: string, updates: Partial<NoteType>) => void;
  onDelete: (id: string) => void;
  onBringToFront: (id: string) => void;
  trashActive: boolean;
  setTrashActive: (active: boolean) => void;
}

const NOTE_COLORS = ['#FFE68F', '#FFB3BA', '#BAFFC9', '#BAE1FF', '#E4C1F9', '#FFD6A5'];

const NoteComponent: React.FC<NoteProps> = ({
  note,
  onUpdate,
  onDelete,
  onBringToFront,
  trashActive,
  setTrashActive
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const noteRef = useRef<HTMLDivElement | null>(null);
  const editableContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isEditing || !editableContentRef.current) {
      return;
    }

    // Keep contentEditable uncontrolled while typing to avoid cursor jumps.
    if (editableContentRef.current.textContent !== note.content) {
      editableContentRef.current.textContent = note.content;
    }
  }, [isEditing, note.content]);

  const handleDragStart = (): void => {
    onBringToFront(note.id);
  };

  const handleDragMove = (id: string, deltaX: number, deltaY: number): void => {
    onUpdate(id, {
      position: {
        x: note.position.x + deltaX,
        y: note.position.y + deltaY
      }
    });

    // Check if over trash zone
    if (noteRef.current) {
      const rect = noteRef.current.getBoundingClientRect();
      const trashRect = document.querySelector('.trash-zone')?.getBoundingClientRect();

      if (trashRect) {
        const isOverTrash = !(
          rect.right < trashRect.left ||
          rect.left > trashRect.right ||
          rect.bottom < trashRect.top ||
          rect.top > trashRect.bottom
        );
        setTrashActive(isOverTrash);
      }
    }
  };



  const handleDragEnd = (): void => {
    if (trashActive) {
      onDelete(note.id);
    }
    setTrashActive(false);
  };

  const { dragHandlers } = useDrag({
    note,
    onDragStart: handleDragStart,
    onDragMove: handleDragMove,
    onDragEnd: handleDragEnd
  });

  const { resizeHandlers } = useResize({
    note,
    onResize: (id: string, width: number, height: number): void => {
      onUpdate(id, { size: { width, height } });
    }
  });

  const handleDoubleClick = (): void => {
    setIsEditing(true);
    onBringToFront(note.id);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>): void => {
    setIsEditing(false);
    onUpdate(note.id, { content: e.currentTarget.textContent || '' });
    onBringToFront(note.id);
  };

  const handleContentInput = (e: React.FormEvent<HTMLDivElement>): void => {
    onUpdate(note.id, { content: e.currentTarget.textContent || '' });
  };

  const handleColorChange = (color: string): void => {
    onUpdate(note.id, { color });
  };

  return (
    <div
      ref={noteRef}
      className="note"
      style={{
        left: note.position.x,
        top: note.position.y,
        width: note.size.width,
        height: note.size.height,
        backgroundColor: note.color,
        zIndex: note.zIndex,
        transform: trashActive ? 'scale(0.95)' : 'scale(1)',
        opacity: trashActive ? 0.7 : 1
      }}
      onDoubleClick={handleDoubleClick}
    >
      <div className="note-header" {...dragHandlers}>
        <span className="drag-handle">⋮⋮</span>
        <div
          className="note-colors"
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {NOTE_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              className={`note-color-dot ${note.color === color ? 'active' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => handleColorChange(color)}
              aria-label={`Set note color ${color}`}
            />
          ))}
        </div>
      </div>

      {isEditing ? (
        <div
          ref={editableContentRef}
          className="note-content"
          contentEditable
          suppressContentEditableWarning
          onInput={handleContentInput}
          onBlur={handleBlur}
          autoFocus
        />
      ) : (
        <div className="note-content">{note.content}</div>
      )}

      <div className="resize-handle" {...resizeHandlers} />
    </div>
  );
};

export const Note = memo(NoteComponent);
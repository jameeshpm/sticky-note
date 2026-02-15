export interface Note {
  id: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  content: string;
  color: string;
  zIndex: number;
}

export interface BoardState {
  notes: Note[];
  trashActive: boolean;
  maxZIndex: number;
}

export type DragType = 'move' | 'resize' | null;

export interface DragState {
  type: DragType;
  noteId: string | null;
  startPos: { x: number; y: number };
  startSize?: { width: number; height: number };
  startMousePos: { x: number; y: number };
}
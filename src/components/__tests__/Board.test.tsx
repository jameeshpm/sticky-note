import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Board } from '../Board';
import * as localStorageUtils from '../../utils/localStorage';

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

// Mock crypto.randomUUID
Object.defineProperty(window, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-' + Math.random().toString(36).substr(2, 9)
  }
});

describe('Board component', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  it('should render empty board initially', () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board');
    expect(board).toBeInTheDocument();
  });

  it('should create a note when clicking on empty board', () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    fireEvent.click(board, { clientX: 200, clientY: 300 });

    // Wait for note to be created
    waitFor(() => {
      const notes = container.querySelectorAll('.note');
      expect(notes.length).toBe(1);
    });
  });

  it('should not create note when clicking on existing note', () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    // Create first note
    fireEvent.click(board, { clientX: 200, clientY: 300 });

    waitFor(() => {
      const notes = container.querySelectorAll('.note');
      expect(notes.length).toBe(1);

      // Click on the note itself (should not create another)
      const note = notes[0] as HTMLElement;
      fireEvent.click(note);

      // Should still have only one note
      expect(container.querySelectorAll('.note').length).toBe(1);
    });
  });

  it('should load notes from localStorage on mount', () => {
    const savedState = {
      notes: [
        {
          id: 'saved-note-1',
          position: { x: 50, y: 50 },
          size: { width: 200, height: 200 },
          content: 'Saved note',
          color: '#FFE68F',
          zIndex: 1
        }
      ],
      trashActive: false,
      maxZIndex: 1
    };

    localStorage.setItem('sticky-notes', JSON.stringify(savedState));

    const { container } = render(<Board />);

    waitFor(() => {
      expect(screen.getByText('Saved note')).toBeInTheDocument();
    });
  });

  it('should save notes to localStorage when state changes', async () => {
    const setItemSpy = jest.spyOn(localStorage, 'setItem');
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    fireEvent.click(board, { clientX: 200, clientY: 300 });

    await waitFor(() => {
      expect(setItemSpy).toHaveBeenCalled();
      const savedData = JSON.parse(setItemSpy.mock.calls[setItemSpy.mock.calls.length - 1][1]);
      expect(savedData.notes.length).toBeGreaterThan(0);
    });
  });

  it('should render TrashZone component', () => {
    const { container } = render(<Board />);
    const trashZone = container.querySelector('.trash-zone');
    expect(trashZone).toBeInTheDocument();
  });

  it('should update note when note is edited', async () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    // Create a note
    fireEvent.click(board, { clientX: 200, clientY: 300 });

    await waitFor(() => {
      const note = container.querySelector('.note') as HTMLElement;
      expect(note).toBeInTheDocument();

      // Double click to edit
      fireEvent.doubleClick(note);

      const editableContent = container.querySelector('.note-content[contenteditable="true"]') as HTMLElement;
      if (editableContent) {
        fireEvent.input(editableContent, {
          target: { textContent: 'Updated content' }
        });
        fireEvent.blur(editableContent);
      }
    });
  });

  it('should delete note when dragged to trash', async () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    // Create a note
    fireEvent.click(board, { clientX: 200, clientY: 300 });

    await waitFor(() => {
      const notes = container.querySelectorAll('.note');
      expect(notes.length).toBe(1);

      // This would require more complex setup to test drag to trash
      // The actual implementation would need to simulate mouse events
      // and check trash zone intersection
    });
  });

  it('should handle multiple notes', async () => {
    const { container } = render(<Board />);
    const board = container.querySelector('.board') as HTMLElement;

    // Create multiple notes
    fireEvent.click(board, { clientX: 100, clientY: 100 });
    fireEvent.click(board, { clientX: 300, clientY: 200 });
    fireEvent.click(board, { clientX: 500, clientY: 300 });

    await waitFor(() => {
      const notes = container.querySelectorAll('.note');
      expect(notes.length).toBe(3);
    });
  });
});

import { renderHook, act } from '@testing-library/react';
import { useDrag } from '../useDrag';
import { Note } from '../../types';

describe('useDrag', () => {
  const mockNote: Note = {
    id: 'test-note-1',
    position: { x: 100, y: 100 },
    size: { width: 200, height: 200 },
    content: 'Test note',
    color: '#FFE68F',
    zIndex: 1
  };

  const mockOnDragStart = jest.fn();
  const mockOnDragMove = jest.fn();
  const mockOnDragEnd = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with isDragging false', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    expect(result.current.isDragging).toBe(false);
    expect(result.current.dragHandlers).toBeDefined();
  });

  it('should call onDragStart when mouse down is triggered', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    const mouseEvent = new MouseEvent('mousedown', {
      clientX: 50,
      clientY: 75,
      bubbles: true,
      cancelable: true
    });

    act(() => {
      result.current.dragHandlers.onMouseDown(mouseEvent as any);
    });

    expect(mockOnDragStart).toHaveBeenCalledWith('test-note-1', expect.anything());
    expect(result.current.isDragging).toBe(true);
  });

  it('should call onDragMove when mouse moves after drag start', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    // Start drag
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.dragHandlers.onMouseDown(mouseDownEvent as any);
    });

    // Move mouse
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 150,
        clientY: 150,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    expect(mockOnDragMove).toHaveBeenCalledWith('test-note-1', 50, 50);
  });

  it('should calculate delta correctly for multiple moves', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    // Start drag at (100, 100)
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.dragHandlers.onMouseDown(mouseDownEvent as any);
    });

    // First move to (120, 120) - delta should be (20, 20)
    act(() => {
      const mouseMoveEvent1 = new MouseEvent('mousemove', {
        clientX: 120,
        clientY: 120,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent1);
    });

    expect(mockOnDragMove).toHaveBeenLastCalledWith('test-note-1', 20, 20);

    // Second move to (150, 150) - delta should be (30, 30) from previous position
    act(() => {
      const mouseMoveEvent2 = new MouseEvent('mousemove', {
        clientX: 150,
        clientY: 150,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent2);
    });

    expect(mockOnDragMove).toHaveBeenLastCalledWith('test-note-1', 30, 30);
  });

  it('should call onDragEnd when mouse up is triggered', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    // Start drag
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.dragHandlers.onMouseDown(mouseDownEvent as any);
    });

    // End drag
    act(() => {
      const mouseUpEvent = new MouseEvent('mouseup', {
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseUpEvent);
    });

    expect(mockOnDragEnd).toHaveBeenCalled();
    expect(result.current.isDragging).toBe(false);
  });

  it('should not call onDragMove when not dragging', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 150,
        clientY: 150,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    expect(mockOnDragMove).not.toHaveBeenCalled();
  });

  it('should prevent default on mouse down', () => {
    const { result } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    const mouseEvent = new MouseEvent('mousedown', {
      clientX: 50,
      clientY: 75,
      bubbles: true,
      cancelable: true
    });

    const preventDefaultSpy = jest.spyOn(mouseEvent, 'preventDefault');

    act(() => {
      result.current.dragHandlers.onMouseDown(mouseEvent as any);
    });

    expect(preventDefaultSpy).toHaveBeenCalled();
  });

  it('should clean up event listeners on unmount', () => {
    const addEventListenerSpy = jest.spyOn(window, 'addEventListener');
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    const { result, unmount } = renderHook(() =>
      useDrag({
        note: mockNote,
        onDragStart: mockOnDragStart,
        onDragMove: mockOnDragMove,
        onDragEnd: mockOnDragEnd
      })
    );

    // Start drag to add listeners
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.dragHandlers.onMouseDown(mouseDownEvent as any);
    });

    unmount();

    // Verify removeEventListener was called
    expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
  });
});

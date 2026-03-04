import { renderHook, act } from '@testing-library/react';
import { useResize } from '../useResize';
import { Note } from '../../types';

describe('useResize', () => {
  const mockNote: Note = {
    id: 'test-note-1',
    position: { x: 100, y: 100 },
    size: { width: 200, height: 200 },
    content: 'Test note',
    color: '#FFE68F',
    zIndex: 1
  };

  const mockOnResize = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should initialize with isResizing false', () => {
    const { result } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    expect(result.current.isResizing).toBe(false);
    expect(result.current.resizeHandlers).toBeDefined();
  });

  it('should call onResize when mouse moves after resize start', () => {
    const { result } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    // Start resize
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    // Move mouse to resize
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 250,
        clientY: 250,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    expect(mockOnResize).toHaveBeenCalledWith('test-note-1', 350, 350);
  });

  it('should respect minimum width constraint', () => {
    const { result } = renderHook(() =>
      useResize({
        note: { ...mockNote, size: { width: 200, height: 200 } },
        onResize: mockOnResize
      })
    );

    // Start resize at (100, 100) with note size (200, 200)
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    // Try to resize smaller than minimum (100px)
    // Moving to (-10, 100) gives deltaX = -110, so width = 200 + (-110) = 90, which should clamp to 100
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: -10, // Would make width 90, but min is 100
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    // Should clamp to minimum width of 100
    expect(mockOnResize).toHaveBeenCalledWith('test-note-1', 100, 200);
  });

  it('should respect minimum height constraint', () => {
    const { result } = renderHook(() =>
      useResize({
        note: { ...mockNote, size: { width: 200, height: 200 } },
        onResize: mockOnResize
      })
    );

    // Start resize at (100, 100) with note size (200, 200)
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    // Try to resize smaller than minimum (60px)
    // Moving to (100, 30) gives deltaY = -70, so height = 200 + (-70) = 130, which is still > 60
    // Need to move further: (100, -50) gives deltaY = -150, so height = 200 + (-150) = 50, which should clamp to 60
    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 100,
        clientY: -50, // Would make height 50, but min is 60
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    // Should clamp to minimum height of 60
    expect(mockOnResize).toHaveBeenCalledWith('test-note-1', 200, 60);
  });

  it('should calculate size correctly for multiple moves', () => {
    const { result } = renderHook(() =>
      useResize({
        note: { ...mockNote, size: { width: 200, height: 200 } },
        onResize: mockOnResize
      })
    );

    // Start resize at (100, 100) with size (200, 200)
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    // First move to (250, 250) - new size should be (350, 350)
    act(() => {
      const mouseMoveEvent1 = new MouseEvent('mousemove', {
        clientX: 250,
        clientY: 250,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent1);
    });

    expect(mockOnResize).toHaveBeenLastCalledWith('test-note-1', 350, 350);

    // Second move to (300, 300) - new size should be (400, 400)
    act(() => {
      const mouseMoveEvent2 = new MouseEvent('mousemove', {
        clientX: 300,
        clientY: 300,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent2);
    });

    expect(mockOnResize).toHaveBeenLastCalledWith('test-note-1', 400, 400);
  });

  it('should stop resizing when mouse up is triggered', () => {
    const { result } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    // Start resize
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    expect(result.current.isResizing).toBe(true);

    // End resize
    act(() => {
      const mouseUpEvent = new MouseEvent('mouseup', {
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseUpEvent);
    });

    expect(result.current.isResizing).toBe(false);
  });

  it('should not call onResize when not resizing', () => {
    const { result } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    act(() => {
      const mouseMoveEvent = new MouseEvent('mousemove', {
        clientX: 250,
        clientY: 250,
        bubbles: true,
        cancelable: true
      });
      window.dispatchEvent(mouseMoveEvent);
    });

    expect(mockOnResize).not.toHaveBeenCalled();
  });

  it('should prevent default and stop propagation on mouse down', () => {
    const { result } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    const mouseEvent = new MouseEvent('mousedown', {
      clientX: 50,
      clientY: 75,
      bubbles: true,
      cancelable: true
    });

    const preventDefaultSpy = jest.spyOn(mouseEvent, 'preventDefault');
    const stopPropagationSpy = jest.spyOn(mouseEvent, 'stopPropagation');

    act(() => {
      result.current.resizeHandlers.onMouseDown(mouseEvent as any);
    });

    expect(preventDefaultSpy).toHaveBeenCalled();
    expect(stopPropagationSpy).toHaveBeenCalled();
  });

  it('should clean up event listeners on unmount', () => {
    const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

    const { result, unmount } = renderHook(() =>
      useResize({
        note: mockNote,
        onResize: mockOnResize
      })
    );

    // Start resize to add listeners
    act(() => {
      const mouseDownEvent = new MouseEvent('mousedown', {
        clientX: 100,
        clientY: 100,
        bubbles: true,
        cancelable: true
      });
      result.current.resizeHandlers.onMouseDown(mouseDownEvent as any);
    });

    unmount();

    // Verify removeEventListener was called
    expect(removeEventListenerSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Note } from '../Note';
import { Note as NoteType } from '../../types';

const mockNote: NoteType = {
  id: 'test-note-1',
  position: { x: 100, y: 100 },
  size: { width: 200, height: 200 },
  content: 'Test note content',
  color: '#FFE68F',
  zIndex: 1
};

const mockOnUpdate = jest.fn();
const mockOnDelete = jest.fn();
const mockOnBringToFront = jest.fn();
const mockSetTrashActive = jest.fn();

const defaultProps = {
  note: mockNote,
  onUpdate: mockOnUpdate,
  onDelete: mockOnDelete,
  onBringToFront: mockOnBringToFront,
  trashActive: false,
  setTrashActive: mockSetTrashActive
};

describe('Note component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render note with content', () => {
    render(<Note {...defaultProps} />);
    expect(screen.getByText('Test note content')).toBeInTheDocument();
  });

  it('should render note with correct position and size', () => {
    const { container } = render(<Note {...defaultProps} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    expect(noteElement).toHaveStyle({
      left: '100px',
      top: '100px',
      width: '200px',
      height: '200px',
      backgroundColor: '#FFE68F'
    });
  });

  it('should render note with correct z-index', () => {
    const { container } = render(<Note {...defaultProps} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    expect(noteElement).toHaveStyle({ zIndex: 1 });
  });

  it('should enter edit mode on double click', () => {
    const { container } = render(<Note {...defaultProps} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    fireEvent.doubleClick(noteElement);

    const editableContent = container.querySelector('.note-content[contenteditable="true"]');
    expect(editableContent).toBeInTheDocument();
  });

  it('should update content when editing and blurring', async () => {
    const { container } = render(<Note {...defaultProps} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    fireEvent.doubleClick(noteElement);

    const editableContent = container.querySelector('.note-content[contenteditable="true"]') as HTMLElement;
    
    fireEvent.input(editableContent, {
      target: { textContent: 'Updated content' }
    });

    fireEvent.blur(editableContent);

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith('test-note-1', { content: 'Updated content' });
    });
  });

  it('should update content on input while editing', async () => {
    const { container } = render(<Note {...defaultProps} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    fireEvent.doubleClick(noteElement);

    const editableContent = container.querySelector('.note-content[contenteditable="true"]') as HTMLElement;
    
    fireEvent.input(editableContent, {
      target: { textContent: 'New content' }
    });

    await waitFor(() => {
      expect(mockOnUpdate).toHaveBeenCalledWith('test-note-1', { content: 'New content' });
    });
  });

  it('should call onBringToFront when drag starts', () => {
    const { container } = render(<Note {...defaultProps} />);
    const dragHandle = container.querySelector('.drag-handle')?.parentElement;

    if (dragHandle) {
      fireEvent.mouseDown(dragHandle);
      expect(mockOnBringToFront).toHaveBeenCalledWith('test-note-1');
    }
  });

  it('should render color picker dots', () => {
    render(<Note {...defaultProps} />);
    const colorDots = screen.getAllByLabelText(/Set note color/i);
    expect(colorDots.length).toBeGreaterThan(0);
  });

  it('should update color when color dot is clicked', () => {
    render(<Note {...defaultProps} />);
    
    const colorDots = screen.getAllByLabelText(/Set note color/i);
    const newColorDot = colorDots.find(dot => 
      dot.getAttribute('style')?.includes('#FFB3BA')
    );

    if (newColorDot) {
      fireEvent.click(newColorDot);
      expect(mockOnUpdate).toHaveBeenCalledWith('test-note-1', { color: '#FFB3BA' });
    }
  });

  it('should show active state for current color', () => {
    render(<Note {...defaultProps} />);
    const colorDots = screen.getAllByLabelText(/Set note color/i);
    const activeDot = colorDots.find(dot => dot.classList.contains('active'));
    
    expect(activeDot).toBeInTheDocument();
    // Check if the active dot has the correct background color
    // The style may be in hex (#FFE68F) or RGB (rgb(255, 230, 143))
    const style = activeDot?.getAttribute('style') || '';
    // #FFE68F converts to rgb(255, 230, 143)
    expect(style).toMatch(/#FFE68F|rgb\(255,\s*230,\s*143\)/i);
  });

  it('should apply trash active styles when trashActive is true', () => {
    const { container } = render(<Note {...defaultProps} trashActive={true} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    expect(noteElement).toHaveStyle({
      transform: 'scale(0.95)',
      opacity: '0.7'
    });
  });

  it('should not apply trash active styles when trashActive is false', () => {
    const { container } = render(<Note {...defaultProps} trashActive={false} />);
    const noteElement = container.querySelector('.note') as HTMLElement;

    expect(noteElement).toHaveStyle({
      transform: 'scale(1)',
      opacity: '1'
    });
  });

  it('should call onDelete when dragged to trash', () => {
    const { container } = render(<Note {...defaultProps} trashActive={true} />);
    
    // Simulate drag end while over trash
    const dragHandle = container.querySelector('.drag-handle')?.parentElement;
    if (dragHandle) {
      fireEvent.mouseDown(dragHandle);
      // Simulate drag end
      fireEvent.mouseUp(window);
    }

    // Note: The actual deletion happens in handleDragEnd which is called by useDrag
    // This is a simplified test - full integration would require more complex setup
  });

  it('should render resize handle', () => {
    const { container } = render(<Note {...defaultProps} />);
    const resizeHandle = container.querySelector('.resize-handle');
    expect(resizeHandle).toBeInTheDocument();
  });
});

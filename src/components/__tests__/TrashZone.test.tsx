import React from 'react';
import { render, screen } from '@testing-library/react';
import { TrashZone } from '../TrashZone';

describe('TrashZone component', () => {
  it('should render trash zone', () => {
    render(<TrashZone active={false} />);
    expect(screen.getByText('Drop here to delete')).toBeInTheDocument();
  });

  it('should render trash icon', () => {
    const { container } = render(<TrashZone active={false} />);
    const trashIcon = container.querySelector('.trash-icon');
    expect(trashIcon).toBeInTheDocument();
    expect(trashIcon?.textContent).toBe('🗑️');
  });

  it('should have active class when active is true', () => {
    const { container } = render(<TrashZone active={true} />);
    const trashZone = container.querySelector('.trash-zone');
    expect(trashZone).toHaveClass('active');
  });

  it('should not have active class when active is false', () => {
    const { container } = render(<TrashZone active={false} />);
    const trashZone = container.querySelector('.trash-zone');
    expect(trashZone).not.toHaveClass('active');
  });
});

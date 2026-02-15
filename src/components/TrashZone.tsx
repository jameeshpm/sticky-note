import React from 'react';
import './TrashZone.css';

interface TrashZoneProps {
  active: boolean;
}

export const TrashZone: React.FC<TrashZoneProps> = ({ active }) => {
  return (
    <div className={`trash-zone ${active ? 'active' : ''}`}>
      <span className="trash-icon">🗑️</span>
      <span>Drop here to delete</span>
    </div>
  );
};
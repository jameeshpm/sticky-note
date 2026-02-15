import { Note } from '../types';

export const mockApi = {
  async saveNotes(notes: Note[]): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('Saved notes:', notes);
        resolve();
      }, 500);
    });
  },

  async loadNotes(): Promise<Note[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([]);
      }, 500);
    });
  }
};
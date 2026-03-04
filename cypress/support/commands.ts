/// <reference types="cypress" />
// ***********************************************
// This example commands.ts shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Custom command to create a note by clicking on the board
       * @example cy.createNote(200, 300)
       */
      createNote(x: number, y: number): Chainable<void>;
      
      /**
       * Custom command to drag a note
       * @example cy.dragNote('.note', 100, 100)
       */
      dragNote(selector: string, deltaX: number, deltaY: number): Chainable<void>;
    }
  }
}

Cypress.Commands.add('createNote', (x: number, y: number) => {
  cy.get('.board').click(x, y);
  cy.wait(100); // Wait for note to be created
});

Cypress.Commands.add('dragNote', (selector: string, deltaX: number, deltaY: number) => {
  cy.get(selector)
    .find('.drag-handle')
    .parent()
    .trigger('mousedown', { which: 1 })
    .trigger('mousemove', { clientX: deltaX, clientY: deltaY })
    .trigger('mouseup');
});

export {};

describe('Sticky Notes Application', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  describe('Note Creation', () => {
    it('should create a new note when clicking on empty board', () => {
      cy.get('.board').click(200, 300);
      cy.get('.note').should('have.length', 1);
    });

    it('should create multiple notes at different positions', () => {
      cy.get('.board').click(100, 100);
      cy.get('.board').click(300, 200);
      cy.get('.board').click(500, 300);

      cy.get('.note').should('have.length', 3);
    });

    it('should not create note when clicking on existing note', () => {
      cy.get('.board').click(200, 300);
      cy.get('.note').should('have.length', 1);

      // Click on the note itself
      cy.get('.note').first().click();
      cy.get('.note').should('have.length', 1);
    });

    it('should create note with default content', () => {
      cy.get('.board').click(200, 300);
      cy.get('.note').first().should('contain.text', 'Double click to edit');
    });
  });

  describe('Note Editing', () => {
    beforeEach(() => {
      cy.get('.board').click(200, 300);
    });

    it('should enter edit mode on double click', () => {
      cy.get('.note').first().dblclick();
      cy.get('.note-content[contenteditable="true"]').should('exist');
    });

    it('should update note content when editing', () => {
      cy.get('.note').first().dblclick();
      cy.get('.note-content[contenteditable="true"]')
        .clear()
        .type('This is my test note');

      cy.get('.note-content[contenteditable="true"]').blur();
      cy.get('.note').first().should('contain.text', 'This is my test note');
    });

    it('should save content when blurring the editable field', () => {
      const testContent = 'Saved content test';

      cy.get('.note').first().dblclick();
      cy.get('.note-content[contenteditable="true"]')
        .clear()
        .type(testContent);
      cy.get('.note-content[contenteditable="true"]').blur();

      // Reload page to verify persistence
      cy.reload();
      cy.get('.note').first().should('contain.text', testContent);
    });
  });

  describe('Note Dragging', () => {
    beforeEach(() => {
      cy.get('.board').click(200, 300);
    });

    it('should drag note to new position', () => {
      cy.get('.note').first().then(($note) => {
        const initialLeft = parseFloat($note.css('left'));
        const initialTop = parseFloat($note.css('top'));
        const noteRect = $note[0].getBoundingClientRect();
        const startX = noteRect.left + noteRect.width / 2;
        const startY = noteRect.top + noteRect.height / 2;

        // Start drag
        cy.get('.note').first()
          .find('.drag-handle')
          .parent()
          .trigger('mousedown', { which: 1, clientX: startX, clientY: startY, force: true });

        // Wait for drag to initialize
        cy.wait(50);

        // Move mouse (trigger on window/document) - move by 100px
        cy.window().then((win) => {
          const moveEvent = new MouseEvent('mousemove', {
            clientX: startX + 100,
            clientY: startY + 100,
            bubbles: true,
            cancelable: true
          });
          win.dispatchEvent(moveEvent);
        });

        // Wait for position update
        cy.wait(100);

        // End drag
        cy.window().then((win) => {
          const upEvent = new MouseEvent('mouseup', {
            bubbles: true,
            cancelable: true
          });
          win.dispatchEvent(upEvent);
        });

        // Wait for final update
        cy.wait(100);

        cy.get('.note').first().then(($movedNote) => {
          const newLeft = parseFloat($movedNote.css('left'));
          const newTop = parseFloat($movedNote.css('top'));
          expect(newLeft).not.to.equal(initialLeft);
          expect(newTop).not.to.equal(initialTop);
        });
      });
    });

    it('should bring note to front when dragging starts', () => {
      // Create additional notes (one already exists from beforeEach)
      cy.get('.board').click(100, 100);
      cy.get('.board').click(200, 200);

      cy.get('.note').should('have.length', 3);

      // Get initial z-index of first note
      cy.get('.note').first().then(($firstNote) => {
        const initialZIndex = parseInt($firstNote.css('z-index'));

        // Drag the first note - use force to avoid coverage issues
        cy.get('.note').first()
          .find('.drag-handle')
          .parent()
          .trigger('mousedown', { which: 1, force: true });

        // Wait for z-index update (bringToFront is called on mousedown)
        cy.wait(100);

        // The z-index should increase (brought to front)
        cy.get('.note').first().should(($note) => {
          const newZIndex = parseInt($note.css('z-index'));
          expect(newZIndex).to.be.greaterThan(initialZIndex);
        });
      });
    });
  });

  describe('Note Resizing', () => {
    beforeEach(() => {
      cy.get('.board').click(200, 300);
    });

    it('should resize note by dragging resize handle', () => {
      cy.get('.note').first().then(($note) => {
        const initialWidth = parseInt($note.css('width'));
        const initialHeight = parseInt($note.css('height'));

        cy.get('.note').first()
          .find('.resize-handle')
          .trigger('mousedown', { which: 1, clientX: initialWidth, clientY: initialHeight })
          .trigger('mousemove', { clientX: initialWidth + 100, clientY: initialHeight + 100 })
          .trigger('mouseup');

        cy.get('.note').first().should(($resizedNote) => {
          const newWidth = parseInt($resizedNote.css('width'));
          const newHeight = parseInt($resizedNote.css('height'));
          expect(newWidth).to.be.greaterThan(initialWidth);
          expect(newHeight).to.be.greaterThan(initialHeight);
        });
      });
    });

    it('should respect minimum size constraints', () => {
      cy.get('.note').first().then(($note) => {
        const initialWidth = parseInt($note.css('width'));
        const initialHeight = parseInt($note.css('height'));

        // Try to resize smaller than minimum
        cy.get('.note').first()
          .find('.resize-handle')
          .trigger('mousedown', { which: 1, clientX: initialWidth, clientY: initialHeight })
          .trigger('mousemove', { clientX: 0, clientY: 0 })
          .trigger('mouseup');

        cy.get('.note').first().should(($resizedNote) => {
          const newWidth = parseInt($resizedNote.css('width'));
          const newHeight = parseInt($resizedNote.css('height'));
          expect(newWidth).to.be.at.least(100); // Minimum width
          expect(newHeight).to.be.at.least(60); // Minimum height
        });
      });
    });
  });

  describe('Note Color Change', () => {
    beforeEach(() => {
      cy.get('.board').click(200, 300);
    });

    it('should change note color when clicking color dot', () => {
      cy.get('.note').first().then(($note) => {
        const initialColor = $note.css('background-color');

        // Find and click a color dot that's not the current active one
        cy.get('.note-color-dot')
          .not('.active')
          .first()
          .click();

        cy.get('.note').first().should(($updatedNote) => {
          const updatedColor = $updatedNote.css('background-color');
          // Color should have changed
          expect(updatedColor).not.to.equal(initialColor);
        });
      });
    });

    it('should highlight active color dot', () => {
      cy.get('.note-color-dot.active').should('exist');
    });
  });

  describe('Note Deletion', () => {
    beforeEach(() => {
      cy.get('.board').click(200, 300);
    });

    it('should show trash zone when dragging note', () => {
      cy.get('.trash-zone').should('exist');

      cy.get('.note').first()
        .find('.drag-handle')
        .parent()
        .trigger('mousedown', { which: 1 });

      // Trash zone should be visible (though may not be active yet)
      cy.get('.trash-zone').should('be.visible');
    });

    it('should delete note when dragged to trash zone', () => {
      cy.get('.board').click(200, 300);
      cy.get('.note').should('have.length', 1);

      // Get viewport dimensions to calculate trash position
      cy.window().then((win) => {
        const viewportHeight = win.innerHeight;
        const viewportWidth = win.innerWidth;
        
        // Trash zone is at bottom center (bottom: 20px, left: 50%)
        // Get trash zone position
        cy.get('.trash-zone').then(($trash) => {
          const trashRect = $trash[0].getBoundingClientRect();
          
          // Get note position and calculate how much to move
          cy.get('.note').first().then(($note) => {
            const noteRect = $note[0].getBoundingClientRect();
            const startX = noteRect.left + noteRect.width / 2;
            const startY = noteRect.top + noteRect.height / 2;

            // Calculate target position: move note so it overlaps with trash zone
            // We want the note's center to be at trash center, or note to overlap trash
            const targetX = trashRect.left + trashRect.width / 2;
            const targetY = trashRect.top + trashRect.height / 2;

            // Start drag
            cy.get('.note').first()
              .find('.drag-handle')
              .parent()
              .trigger('mousedown', { which: 1, clientX: startX, clientY: startY, force: true });

            // Wait for drag to initialize
            cy.wait(100);

            // Move mouse to position where note will overlap with trash
            // Move in smaller increments to ensure smooth movement
            const steps = 5;
            for (let i = 1; i <= steps; i++) {
              const stepX = startX + (targetX - startX) * (i / steps);
              const stepY = startY + (targetY - startY) * (i / steps);
              
              cy.window().then((win) => {
                const moveEvent = new MouseEvent('mousemove', {
                  clientX: stepX,
                  clientY: stepY,
                  bubbles: true,
                  cancelable: true
                });
                win.dispatchEvent(moveEvent);
              });
              
              cy.wait(50);
            }

            // Wait for final position update and trash detection
            cy.wait(300);

            // Verify trash is active - the note should now overlap with trash
            cy.get('.trash-zone').should('have.class', 'active');

            // End drag (trigger on window)
            cy.window().then((win) => {
              const upEvent = new MouseEvent('mouseup', {
                bubbles: true,
                cancelable: true
              });
              win.dispatchEvent(upEvent);
            });

            // Wait for deletion
            cy.wait(200);

            // Note should be deleted
            cy.get('.note').should('have.length', 0);
          });
        });
      });
    });
  });

  describe('Persistence', () => {
    it('should persist notes in localStorage', () => {
      cy.get('.board').click(200, 300);
      cy.get('.note').first().dblclick();
      cy.get('.note-content[contenteditable="true"]')
        .clear()
        .type('Persistent note');
      cy.get('.note-content[contenteditable="true"]').blur();

      // Reload page
      cy.reload();

      // Note should still exist
      cy.get('.note').should('have.length', 1);
      cy.get('.note').first().should('contain.text', 'Persistent note');
    });

    it('should persist note positions after drag', () => {
      cy.get('.board').click(200, 300);

      cy.get('.note').first()
        .find('.drag-handle')
        .parent()
        .trigger('mousedown', { which: 1, clientX: 200, clientY: 300 })
        .trigger('mousemove', { clientX: 400, clientY: 500 })
        .trigger('mouseup');

      cy.get('.note').first().then(($note) => {
        const savedLeft = $note.css('left');
        const savedTop = $note.css('top');

        // Reload page
        cy.reload();

        // Position should be preserved
        cy.get('.note').first().should(($reloadedNote) => {
          expect($reloadedNote.css('left')).to.equal(savedLeft);
          expect($reloadedNote.css('top')).to.equal(savedTop);
        });
      });
    });

    it('should persist note sizes after resize', () => {
      cy.get('.board').click(200, 300);

      cy.get('.note').first().then(($note) => {
        const initialWidth = parseInt($note.css('width'));
        const initialHeight = parseInt($note.css('height'));

        cy.get('.note').first()
          .find('.resize-handle')
          .trigger('mousedown', { which: 1, clientX: initialWidth, clientY: initialHeight })
          .trigger('mousemove', { clientX: initialWidth + 100, clientY: initialHeight + 100 })
          .trigger('mouseup');

        cy.get('.note').first().then(($resizedNote) => {
          const savedWidth = $resizedNote.css('width');
          const savedHeight = $resizedNote.css('height');

          // Reload page
          cy.reload();

          // Size should be preserved
          cy.get('.note').first().should(($reloadedNote) => {
            expect($reloadedNote.css('width')).to.equal(savedWidth);
            expect($reloadedNote.css('height')).to.equal(savedHeight);
          });
        });
      });
    });

    it('should persist note colors', () => {
      cy.get('.board').click(200, 300);

      cy.get('.note-color-dot')
        .not('.active')
        .first()
        .click();

      cy.get('.note').first().then(($note) => {
        const savedColor = $note.css('background-color');

        // Reload page
        cy.reload();

        // Color should be preserved
        cy.get('.note').first().should(($reloadedNote) => {
          expect($reloadedNote.css('background-color')).to.equal(savedColor);
        });
      });
    });
  });

  describe('Multiple Notes Interaction', () => {
    it('should handle multiple notes independently', () => {
      // Create multiple notes
      cy.get('.board').click(100, 100);
      cy.get('.board').click(300, 200);
      cy.get('.board').click(500, 300);

      cy.get('.note').should('have.length', 3);

      // Edit first note
      cy.get('.note').first().dblclick();
      cy.get('.note-content[contenteditable="true"]')
        .clear()
        .type('First note');
      cy.get('.note-content[contenteditable="true"]').blur();

      // Edit second note
      cy.get('.note').eq(1).dblclick();
      cy.get('.note-content[contenteditable="true"]')
        .clear()
        .type('Second note');
      cy.get('.note-content[contenteditable="true"]').blur();

      // Verify both notes have different content
      cy.get('.note').first().should('contain.text', 'First note');
      cy.get('.note').eq(1).should('contain.text', 'Second note');
    });

    it('should maintain z-index order when interacting with notes', () => {
      // Clear any existing notes first
      cy.clearLocalStorage();
      cy.reload();
      
      // Wait for page to load
      cy.get('.board').should('be.visible');
      
      // Create notes
      cy.get('.board').click(100, 100);
      cy.wait(50);
      cy.get('.board').click(200, 200);
      cy.wait(50);
      cy.get('.board').click(300, 300);
      cy.wait(50);

      cy.get('.note').should('have.length', 3);

      // Get initial z-index of the middle note
      cy.get('.note').eq(1).then(($middleNote) => {
        const initialZIndex = parseInt($middleNote.css('z-index'));

        // Drag middle note - should bring it to front
        cy.get('.note').eq(1)
          .find('.drag-handle')
          .parent()
          .trigger('mousedown', { which: 1, force: true });

        // Wait for z-index update (bringToFront is called on mousedown)
        cy.wait(150);

        // Check that z-index increased
        cy.get('.note').eq(1).should(($note) => {
          const newZIndex = parseInt($note.css('z-index'));
          expect(newZIndex).to.be.greaterThan(initialZIndex);
        });
      });
    });
  });
});

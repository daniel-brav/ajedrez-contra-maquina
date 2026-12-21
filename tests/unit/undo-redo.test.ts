// Pruebas unitarias de UndoRedoHistory (H3.2): deshacer y rehacer con dos pilas.
import { describe, expect, it } from 'vitest';
import { UndoRedoHistory } from '../../src/shared/structures/undo-redo.ts';

describe('UndoRedoHistory (H3.2)', () => {
    it('empieza vacío sin acciones para deshacer ni rehacer', () => {
        const history = new UndoRedoHistory<string>();
        expect(history.canUndo()).toBe(false);
        expect(history.canRedo()).toBe(false);
        expect(history.undo()).toBeUndefined();
        expect(history.redo()).toBeUndefined();
    });

    it('deshace y rehace en orden LIFO (última acción primero)', () => {
        const history = new UndoRedoHistory<string>();
        history.record('create:white-lvl3');
        history.record('create:black-lvl5');

        expect(history.canUndo()).toBe(true);
        expect(history.undoCount).toBe(2);

        expect(history.undo()).toBe('create:black-lvl5');
        expect(history.canRedo()).toBe(true);
        expect(history.redoCount).toBe(1);

        expect(history.undo()).toBe('create:white-lvl3');
        expect(history.canUndo()).toBe(false);

        expect(history.redo()).toBe('create:white-lvl3');
        expect(history.redo()).toBe('create:black-lvl5');
        expect(history.canRedo()).toBe(false);
    });

    it('registrar una acción nueva limpia la pila de rehacer', () => {
        const history = new UndoRedoHistory<string>();
        history.record('move-1');
        history.record('move-2');

        expect(history.undo()).toBe('move-2');
        expect(history.canRedo()).toBe(true);

        history.record('move-3');
        expect(history.canRedo()).toBe(false);
        expect(history.redo()).toBeUndefined();
        expect(history.undo()).toBe('move-3');
    });
});
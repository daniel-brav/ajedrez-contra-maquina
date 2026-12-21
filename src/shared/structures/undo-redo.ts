// Historia H3.2 · Historial Deshacer / Rehacer usando dos pilas (Stack).
// Cada acción nueva entra en `undoStack` y limpia `redoStack`.
// Al deshacer (Ctrl+Z) pasamos el tope de `undoStack` a `redoStack`.
// Al rehacer (Ctrl+Y) pasamos el tope de `redoStack` a `undoStack`.
import { Stack } from './stack.ts';

export class UndoRedoHistory<T> {
    #undoStack = new Stack<T>();
    #redoStack = new Stack<T>();

    /** Registra una acción nueva y limpia la pila de rehacer. O(1). */
    record(action: T): void {
        this.#undoStack.push(action);
        this.#redoStack.clear();
    }

    /** Deshace la última acción: la mueve a la pila de rehacer y la devuelve. O(1). */
    undo(): T | undefined {
        const action = this.#undoStack.pop();
        if (action === undefined) return undefined;
        this.#redoStack.push(action);
        return action;
    }

    /** Rehace la última acción deshecha: la devuelve a la pila de deshacer. O(1). */
    redo(): T | undefined {
        const action = this.#redoStack.pop();
        if (action === undefined) return undefined;
        this.#undoStack.push(action);
        return action;
    }

    /** Indica si hay acciones disponibles para deshacer. O(1). */
    canUndo(): boolean {
        return !this.#undoStack.isEmpty();
    }

    /** Indica si hay acciones disponibles para rehacer. O(1). */
    canRedo(): boolean {
        return !this.#redoStack.isEmpty();
    }

    /** Cantidad de acciones listas para deshacer. O(1). */
    get undoCount(): number {
        return this.#undoStack.size;
    }

    /** Cantidad de acciones listas para rehacer. O(1). */
    get redoCount(): number {
        return this.#redoStack.size;
    }

    /** Vacía ambas pilas. O(1). */
    clear(): void {
        this.#undoStack.clear();
        this.#redoStack.clear();
    }
}
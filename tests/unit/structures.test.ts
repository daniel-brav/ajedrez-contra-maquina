// Pruebas unitarias de las estructuras de datos (épica E3).
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';

describe('DoublyLinkedList (H3.1)', () => {
  it('append y prepend agregan al final y al inicio', () => {
    const list = new DoublyLinkedList<string>();
    expect(list.isEmpty()).toBe(true);

    list.append('1. e4');
    list.append('1... e5');
    list.prepend('Partida iniciada');

    expect(list.size).toBe(3);
    expect(list.isEmpty()).toBe(false);
    expect(list.get(0)).toBe('Partida iniciada');
    expect(list.get(2)).toBe('1... e5');
    expect(list.toArray()).toEqual(['Partida iniciada', '1. e4', '1... e5']);
  });

  it('removeAt elimina por posición y reconecta los vecinos', () => {
    const list = new DoublyLinkedList<number>();
    list.append(10);
    list.append(20);
    list.append(30);
    list.append(40);

    // Eliminar en el medio
    expect(list.removeAt(1)).toBe(20);
    expect(list.toArray()).toEqual([10, 30, 40]);
    expect(list.toReverseArray()).toEqual([40, 30, 10]);

    // Eliminar al inicio y al final
    expect(list.removeAt(0)).toBe(10);
    expect(list.removeAt(1)).toBe(40);
    expect(list.toArray()).toEqual([30]);

    // Eliminar el único elemento restante y probar índices fuera de rango
    expect(list.removeAt(0)).toBe(30);
    expect(list.isEmpty()).toBe(true);
    expect(list.removeAt(0)).toBeUndefined();
    expect(list.removeAt(-1)).toBeUndefined();
  });

  it('toArray recorre de inicio a fin y toReverseArray de fin a inicio', () => {
    const list = new DoublyLinkedList<string>();
    list.append('e2e4');
    list.append('e7e5');
    list.append('g1f3');

    expect(list.toArray()).toEqual(['e2e4', 'e7e5', 'g1f3']);
    expect(list.toReverseArray()).toEqual(['g1f3', 'e7e5', 'e2e4']);

    list.clear();
    expect(list.size).toBe(0);
    expect(list.toArray()).toEqual([]);
  });
});
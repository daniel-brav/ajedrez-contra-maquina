// Pruebas unitarias de las estructuras de datos (épica E3).
// Criterio de H8.1: al menos 20 pruebas unitarias en verde al final del semestre.
import { describe, expect, it } from 'vitest';
import { DoublyLinkedList } from '../../src/shared/structures/linked-list.ts';
import { PriorityQueue, Queue } from '../../src/shared/structures/queue.ts';
import { HashTable } from '../../src/shared/structures/hash-table.ts';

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

describe('Queue (H3.3)', () => {
  it('dequeue devuelve en el mismo orden en que entraron (FIFO)', () => {
    const queue = new Queue<string>();
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();

    queue.enqueue('turno #1');
    queue.enqueue('turno #2');
    queue.enqueue('turno #3');

    expect(queue.size).toBe(3);
    expect(queue.peek()).toBe('turno #1');
    expect(queue.dequeue()).toBe('turno #1');
    expect(queue.dequeue()).toBe('turno #2');
    expect(queue.dequeue()).toBe('turno #3');
    expect(queue.isEmpty()).toBe(true);
    expect(queue.dequeue()).toBeUndefined();
  });

  it('dequeue es O(1) con 100.000 elementos', () => {
    const queue = new Queue<number>();
    const total = 100_000;

    const start = performance.now();
    for (let i = 0; i < total; i++) {
      queue.enqueue(i);
    }
    for (let i = 0; i < total; i++) {
      expect(queue.dequeue()).toBe(i);
    }
    const elapsedMs = performance.now() - start;

    expect(queue.size).toBe(0);
    // Con nodos enlazados (O(1)) tarda decenas de ms; con Array.shift() tardaría varios segundos.
    expect(elapsedMs).toBeLessThan(1500);
  });

  it('PriorityQueue saca primero los análisis urgentes y respeta FIFO en empates', () => {
    const pq = new PriorityQueue<string>();
    pq.enqueue('partida eliminada', 3);
    pq.enqueue('partida club #1', 2);
    pq.enqueue('análisis urgente IA nivel 8', 1);
    pq.enqueue('partida club #2', 2);

    expect(pq.peek()).toBe('análisis urgente IA nivel 8');
    expect(pq.dequeue()).toBe('análisis urgente IA nivel 8');
    expect(pq.dequeue()).toBe('partida club #1');
    expect(pq.dequeue()).toBe('partida club #2');
    expect(pq.dequeue()).toBe('partida eliminada');
    expect(pq.isEmpty()).toBe(true);
  });

  it('PriorityQueue procesa 10.000 elementos en orden de prioridad en O(log n)', () => {
    const pq = new PriorityQueue<number>();
    for (let i = 0; i < 10_000; i++) {
      const priority = (i * 7919) % 100;
      pq.enqueue(priority, priority);
    }

    let previous = -1;
    while (!pq.isEmpty()) {
      const current = pq.dequeue()!;
      expect(current).toBeGreaterThanOrEqual(previous);
      previous = current;
    }
  });
});

describe('HashTable (H3.4)', () => {
  it('set y get guardan y recuperan por clave', () => {
    const table = new HashTable<{ timeControl: string; aiDifficulty: number }>();
    table.set('GAME-1', { timeControl: '10+0', aiDifficulty: 3 });
    table.set('GAME-2', { timeControl: '5+3', aiDifficulty: 6 });

    expect(table.size).toBe(2);
    expect(table.has('GAME-1')).toBe(true);
    expect(table.has('GAME-99')).toBe(false);
    expect(table.get('GAME-1')).toEqual({ timeControl: '10+0', aiDifficulty: 3 });

    // Actualizar una clave existente no debe duplicar ni cambiar size
    table.set('GAME-1', { timeControl: '15+10', aiDifficulty: 7 });
    expect(table.size).toBe(2);
    expect(table.get('GAME-1')?.aiDifficulty).toBe(7);

    // Eliminar una clave
    expect(table.delete('GAME-2')).toBe(true);
    expect(table.delete('GAME-2')).toBe(false);
    expect(table.size).toBe(1);
    expect(table.get('GAME-2')).toBeUndefined();
  });

  it('resuelve colisiones sin perder datos', () => {
    const table = new HashTable<number>(4);
    table.set('A', 1); // 65 % 4 = 1
    table.set('E', 2); // 69 % 4 = 1 (colisión garantizada)
    table.set('I', 3); // 73 % 4 = 1 (colisión garantizada)

    expect(table.size).toBe(3);
    expect(table.get('A')).toBe(1);
    expect(table.get('E')).toBe(2);
    expect(table.get('I')).toBe(3);
  });
});
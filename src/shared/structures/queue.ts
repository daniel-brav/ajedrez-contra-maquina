// Historia H3.3 · Cola FIFO en O(1) y Cola de prioridad (min-heap) en O(log n).
// En Rey Azul procesan turnos y análisis pendientes del motor IA
// (prioridad 1 = partida nivel maestro 6-8, prioridad 2 = normal, prioridad 3 = baja).

type QueueNode<T> = {
  value: T;
  next: QueueNode<T> | null;
};

/**
 * Cola FIFO (First In, First Out): el primero en entrar es el primero en salir.
 * Usa nodos enlazados con punteros al frente (`head`) y al final (`tail`),
 * logrando `enqueue` y `dequeue` en O(1) (a diferencia de `Array.shift()` que es O(n)).
 */
export class Queue<T> {
  #head: QueueNode<T> | null = null;
  #tail: QueueNode<T> | null = null;
  #size = 0;

  /** Agrega un elemento al final de la cola. Complejidad: O(1). */
  enqueue(value: T): void {
    const node: QueueNode<T> = { value, next: null };

    if (this.#tail === null) {
      // Si la cola estaba vacía, head y tail apuntan al nuevo nodo.
      this.#head = node;
      this.#tail = node;
    } else {
      // Enlazamos después del último y avanzamos tail.
      this.#tail.next = node;
      this.#tail = node;
    }

    this.#size++;
  }

  /** Saca y devuelve el elemento del frente, o undefined si está vacía. Complejidad: O(1). */
  dequeue(): T | undefined {
    if (this.#head === null) return undefined;

    const value = this.#head.value;
    this.#head = this.#head.next;

    // Si sacamos el último elemento, también limpiamos tail.
    if (this.#head === null) {
      this.#tail = null;
    }

    this.#size--;
    return value;
  }

  /** Mira el elemento del frente sin sacarlo. Complejidad: O(1). */
  peek(): T | undefined {
    return this.#head?.value;
  }

  /** Cantidad actual de elementos en la cola. O(1). */
  get size(): number {
    return this.#size;
  }

  /** Indica si la cola está vacía. O(1). */
  isEmpty(): boolean {
    return this.#size === 0;
  }

  /** Vacía la cola. O(1). */
  clear(): void {
    this.#head = null;
    this.#tail = null;
    this.#size = 0;
  }
}

type PriorityEntry<T> = {
  value: T;
  priority: number;
  order: number;
};

/**
 * Cola de prioridad implementada con un montículo binario mínimo (min-heap).
 * Un número de prioridad más pequeño sale primero (ej.: 1 = urgente, 2 = normal, 3 = baja).
 * Si dos elementos tienen igual prioridad, sale primero el que llegó antes (desempate FIFO).
 */
export class PriorityQueue<T> {
  #heap: PriorityEntry<T>[] = [];
  #sequence = 0;

  /** Compara dos entradas: devuelve true si `a` debe salir antes que `b`. */
  #hasHigherPriority(a: PriorityEntry<T>, b: PriorityEntry<T>): boolean {
    if (a.priority !== b.priority) {
      return a.priority < b.priority;
    }
    return a.order < b.order;
  }

  /** Inserta un elemento con su prioridad y reordena hacia arriba. Complejidad: O(log n). */
  enqueue(value: T, priority: number): void {
    this.#heap.push({ value, priority, order: this.#sequence++ });
    this.#bubbleUp(this.#heap.length - 1);
  }

  /** Saca y devuelve el elemento más prioritario y reordena hacia abajo. Complejidad: O(log n). */
  dequeue(): T | undefined {
    if (this.#heap.length === 0) return undefined;

    const top = this.#heap[0]!;
    const last = this.#heap.pop()!;

    if (this.#heap.length > 0) {
      this.#heap[0] = last;
      this.#bubbleDown(0);
    }

    return top.value;
  }

  /** Mira el elemento más prioritario sin sacarlo. Complejidad: O(1). */
  peek(): T | undefined {
    return this.#heap[0]?.value;
  }

  /** Cantidad actual de elementos en la cola de prioridad. O(1). */
  get size(): number {
    return this.#heap.length;
  }

  /** Indica si la cola de prioridad está vacía. O(1). */
  isEmpty(): boolean {
    return this.#heap.length === 0;
  }

  /** Vacía la cola de prioridad. O(1). */
  clear(): void {
    this.#heap = [];
    this.#sequence = 0;
  }

  /** Sube un nodo mientras tenga mayor prioridad que su padre. */
  #bubbleUp(index: number): void {
    let current = index;
    while (current > 0) {
      const parent = Math.floor((current - 1) / 2);
      if (!this.#hasHigherPriority(this.#heap[current]!, this.#heap[parent]!)) {
        break;
      }
      [this.#heap[current], this.#heap[parent]] = [this.#heap[parent]!, this.#heap[current]!];
      current = parent;
    }
  }

  /** Baja un nodo intercambiándolo con su hijo más prioritario. */
  #bubbleDown(index: number): void {
    let current = index;
    const length = this.#heap.length;

    while (true) {
      const left = 2 * current + 1;
      const right = 2 * current + 2;
      let best = current;

      if (left < length && this.#hasHigherPriority(this.#heap[left]!, this.#heap[best]!)) {
        best = left;
      }
      if (right < length && this.#hasHigherPriority(this.#heap[right]!, this.#heap[best]!)) {
        best = right;
      }
      if (best === current) break;

      [this.#heap[current], this.#heap[best]] = [this.#heap[best]!, this.#heap[current]!];
      current = best;
    }
  }
}
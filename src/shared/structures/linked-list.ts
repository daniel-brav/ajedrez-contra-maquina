// Historia H3.1 · Lista doblemente enlazada.
// Cada nodo conoce a su vecino anterior (`prev`) y a su vecino siguiente (`next`).
// En Rey Azul sirve para llevar el historial cronológico de acciones/jugadas de la sesión
// (recorrer hacia adelante desde `head` y hacia atrás desde `tail`).

type ListNode<T> = {
  value: T;
  prev: ListNode<T> | null;
  next: ListNode<T> | null;
};

export class DoublyLinkedList<T> {
  #head: ListNode<T> | null = null;
  #tail: ListNode<T> | null = null;
  #size = 0;

  /** Agrega un elemento al final de la lista. Complejidad: O(1). */
  append(value: T): void {
    const node: ListNode<T> = { value, prev: this.#tail, next: null };

    if (this.#tail === null) {
      // Si la lista estaba vacía, el nuevo nodo es a la vez primero y último.
      this.#head = node;
      this.#tail = node;
    } else {
      // Enlazamos el último actual con el nuevo nodo y movemos tail.
      this.#tail.next = node;
      this.#tail = node;
    }

    this.#size++;
  }

  /** Agrega un elemento al inicio de la lista. Complejidad: O(1). */
  prepend(value: T): void {
    const node: ListNode<T> = { value, prev: null, next: this.#head };

    if (this.#head === null) {
      // Si la lista estaba vacía, head y tail apuntan al mismo nodo.
      this.#head = node;
      this.#tail = node;
    } else {
      // El antiguo primero apunta hacia atrás al nuevo nodo y movemos head.
      this.#head.prev = node;
      this.#head = node;
    }

    this.#size++;
  }

  /** Busca el nodo en una posición válida. Complejidad: O(n). */
  #nodeAt(index: number): ListNode<T> | null {
    if (!Number.isInteger(index) || index < 0 || index >= this.#size) return null;

    let current = this.#head;
    for (let i = 0; i < index; i++) {
      current = current?.next ?? null;
    }
    return current;
  }

  /** Devuelve el valor en la posición indicada sin eliminarlo. Complejidad: O(n). */
  get(index: number): T | undefined {
    return this.#nodeAt(index)?.value;
  }

  /** Elimina el nodo en la posición `index`, reconecta sus vecinos y devuelve su valor. O(n). */
  removeAt(index: number): T | undefined {
    const target = this.#nodeAt(index);
    if (target === null) return undefined;

    // Reconectar el vecino anterior con el siguiente.
    if (target.prev !== null) {
      target.prev.next = target.next;
    } else {
      // Si no tenía anterior, estábamos eliminando el primer nodo (head).
      this.#head = target.next;
    }

    // Reconectar el vecino siguiente con el anterior.
    if (target.next !== null) {
      target.next.prev = target.prev;
    } else {
      // Si no tenía siguiente, estábamos eliminando el último nodo (tail).
      this.#tail = target.prev;
    }

    // Soltamos las referencias del nodo borrado para que el recolector de basura libere memoria.
    target.prev = null;
    target.next = null;
    this.#size--;
    return target.value;
  }

  /** Cantidad actual de elementos en la lista. O(1). */
  get size(): number {
    return this.#size;
  }

  /** Indica si la lista no tiene elementos. O(1). */
  isEmpty(): boolean {
    return this.#size === 0;
  }

  /** Recorre la lista desde el inicio (`head`) hasta el final (`tail`). O(n). */
  toArray(): T[] {
    const result: T[] = [];
    let current = this.#head;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }

  /** Recorre la lista al revés, desde el final (`tail`) hasta el inicio (`head`). O(n). */
  toReverseArray(): T[] {
    const result: T[] = [];
    let current = this.#tail;
    while (current !== null) {
      result.push(current.value);
      current = current.prev;
    }
    return result;
  }

  /** Vacía la lista soltando las referencias a los extremos. O(1). */
  clear(): void {
    this.#head = null;
    this.#tail = null;
    this.#size = 0;
  }
}
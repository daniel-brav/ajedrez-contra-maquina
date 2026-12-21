// Historia H3.4 · Tabla hash propia con manejo de colisiones por encadenamiento.
// NO usa `Map` ni objetos como diccionario por dentro: usa un arreglo fijo de cubetas (buckets).
// En Rey Azul permite indexar y buscar partidas por código exacto (ej. "GAME-42") en O(1) promedio.

type BucketEntry<V> = {
  key: string;
  value: V;
};

const DEFAULT_CAPACITY = 64;
const MAX_LOAD_FACTOR = 0.75;

export class HashTable<V> {
  #buckets: BucketEntry<V>[][];
  #size = 0;

  /** Crea una tabla hash con un arreglo inicial de cubetas vacías. */
  constructor(initialCapacity = DEFAULT_CAPACITY) {
    const capacity = Math.max(4, Math.floor(initialCapacity));
    this.#buckets = Array.from({ length: capacity }, () => []);
  }

  /**
   * Convierte una clave de texto en un índice válido entre 0 y `capacity - 1`.
   * Usa un hash polinomial simple (base 31) aplicando módulo en cada paso para evitar desbordes.
   */
  #hash(key: string, capacity = this.#buckets.length): number {
    let hash = 0;
    for (let i = 0; i < key.length; i++) {
      hash = (hash * 31 + key.charCodeAt(i)) % capacity;
    }
    return hash;
  }

  /**
   * Duplica la cantidad de cubetas y reubica todos los pares [clave, valor].
   * Mantiene cortas las listas de cada cubeta para conservar búsqueda O(1) promedio.
   */
  #rehash(): void {
    const newCapacity = this.#buckets.length * 2;
    const newBuckets: BucketEntry<V>[][] = Array.from({ length: newCapacity }, () => []);

    for (const bucket of this.#buckets) {
      for (const entry of bucket) {
        const index = this.#hash(entry.key, newCapacity);
        newBuckets[index]!.push(entry);
      }
    }

    this.#buckets = newBuckets;
  }

  /** Inserta o actualiza una clave. Si se supera el factor de carga (0.75), crece la tabla. O(1) promedio. */
  set(key: string, value: V): void {
    const index = this.#hash(key);
    const bucket = this.#buckets[index]!;

    // Si la clave ya existía en esta cubeta, solo actualizamos su valor.
    for (const entry of bucket) {
      if (entry.key === key) {
        entry.value = value;
        return;
      }
    }

    // Si agregar un elemento nuevo supera 0.75 de ocupación, duplicamos antes de insertar.
    if ((this.#size + 1) / this.#buckets.length > MAX_LOAD_FACTOR) {
      this.#rehash();
      const newIndex = this.#hash(key);
      this.#buckets[newIndex]!.push({ key, value });
    } else {
      bucket.push({ key, value });
    }

    this.#size++;
  }

  /** Busca el valor asociado a `key` en su cubeta, o devuelve undefined si no existe. O(1) promedio. */
  get(key: string): V | undefined {
    const bucket = this.#buckets[this.#hash(key)]!;
    for (const entry of bucket) {
      if (entry.key === key) return entry.value;
    }
    return undefined;
  }

  /** Indica si la clave está guardada en la tabla. O(1) promedio. */
  has(key: string): boolean {
    const bucket = this.#buckets[this.#hash(key)]!;
    for (const entry of bucket) {
      if (entry.key === key) return true;
    }
    return false;
  }

  /** Elimina una clave de su cubeta y devuelve true si existía. O(1) promedio. */
  delete(key: string): boolean {
    const bucket = this.#buckets[this.#hash(key)]!;
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i]!.key === key) {
        bucket.splice(i, 1);
        this.#size--;
        return true;
      }
    }
    return false;
  }

  /** Cantidad de elementos guardados en la tabla. O(1). */
  get size(): number {
    return this.#size;
  }

  /** Cantidad actual de cubetas internas (útil para inspeccionar el rehash). O(1). */
  get capacity(): number {
    return this.#buckets.length;
  }

  /** Vacía la tabla reiniciando sus cubetas al tamaño inicial por defecto. */
  clear(): void {
    this.#buckets = Array.from({ length: DEFAULT_CAPACITY }, () => []);
    this.#size = 0;
  }
}
// Historia H5.2 · Log de operaciones con descriptores de archivo (Unidad 3).
// Abre el archivo UNA sola vez con `fs.open` en modo 'a' (append) para obtener un
// FileHandle (descriptor de archivo asignado por el sistema operativo), escribe cada
// operación como una línea JSON (NDJSON) y cierra el descriptor al apagar el servidor.
import { mkdir, open } from 'node:fs/promises';
import path from 'node:path';
import { logger } from './logger.ts';

export type OperationEntry = {
  action: string;
  entity: string;
  id?: number;
};

export type OperationLog = {
  /** Número entero del descriptor de archivo (fd) prestado por el sistema operativo. */
  readonly fd: number;
  /** Escribe una línea JSON con marca de tiempo usando el descriptor abierto. */
  write(entry: OperationEntry): Promise<void>;
  /** Cierra el descriptor para devolver el recurso al sistema operativo. */
  close(): Promise<void>;
};

/**
 * Abre un log append-only en `filePath` usando `fs.open(..., 'a')`.
 * Crea la carpeta destino si todavía no existe (por ejemplo `data/`).
 */
export async function openOperationLog(filePath: string): Promise<OperationLog> {
  await mkdir(path.dirname(filePath), { recursive: true });

  // Abrimos el archivo una sola vez en modo 'a' (agregar al final sin borrar lo anterior).
  const handle = await open(filePath, 'a');
  let closed = false;

  logger.debug(`Log de operaciones abierto en ${filePath} (fd=${handle.fd})`);

  return {
    get fd(): number {
      return handle.fd;
    },

    async write(entry: OperationEntry): Promise<void> {
      if (closed) {
        throw new Error('No se puede escribir: el descriptor del log de operaciones ya está cerrado.');
      }
      const line = `${JSON.stringify({ timestamp: new Date().toISOString(), ...entry })}\n`;
      // Escribimos directamente sobre el descriptor abierto.
      await handle.write(line, null, 'utf8');
    },

    async close(): Promise<void> {
      if (closed) return;
      closed = true;
      await handle.close();
      logger.debug('Log de operaciones cerrado (fd liberado)');
    },
  };
}

/**
 * Genera un archivo de respaldo en formato JSON usando un descriptor de archivo
 * y garantizando su cierre en `finally` incluso si ocurre un error al escribir.
 */
export async function writeJsonBackup(filePath: string, data: unknown): Promise<void> {
  await mkdir(path.dirname(filePath), { recursive: true });
  const handle = await open(filePath, 'w');
  try {
    const content = `${JSON.stringify(data, null, 2)}\n`;
    await handle.write(content, 0, 'utf8');
  } finally {
    // Siempre cerramos el descriptor para evitar fugas de recursos (file descriptor leak).
    await handle.close();
  }
}
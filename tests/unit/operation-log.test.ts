// Pruebas unitarias de H5.2 · Log de operaciones con descriptores de archivo y respaldo JSON.
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { openOperationLog, writeJsonBackup } from '../../src/shared/operation-log.ts';

let tempDir = '';

beforeEach(async () => {
    tempDir = await mkdtemp(path.join(os.tmpdir(), 'rey-azul-oplog-'));
});

afterEach(async () => {
    if (tempDir) {
        await rm(tempDir, { recursive: true, force: true });
    }
});

describe('OperationLog con descriptores de archivo (H5.2)', () => {
    it('abre un descriptor válido, registra líneas JSON en modo append y se cierra limpio', async () => {
        const logPath = path.join(tempDir, 'nested', 'operaciones.log');
        const log = await openOperationLog(logPath);

        expect(log.fd).toBeGreaterThan(0);

        await log.write({ action: 'create', entity: 'game', id: 1 });
        await log.write({ action: 'update', entity: 'game', id: 1 });
        await log.write({ action: 'delete', entity: 'game', id: 1 });
        await log.close();

        // Cerrar dos veces es seguro (idempotente), pero escribir tras cerrar debe fallar.
        await expect(log.close()).resolves.toBeUndefined();
        await expect(log.write({ action: 'create', entity: 'game', id: 2 })).rejects.toThrow(/cerrado/i);

        const content = await readFile(logPath, 'utf8');
        const lines = content
            .trim()
            .split('\n')
            .map((line) => JSON.parse(line) as { timestamp: string; action: string; entity: string; id: number });

        expect(lines).toHaveLength(3);
        expect(lines[0]).toMatchObject({ action: 'create', entity: 'game', id: 1 });
        expect(lines[1]).toMatchObject({ action: 'update', entity: 'game', id: 1 });
        expect(lines[2]).toMatchObject({ action: 'delete', entity: 'game', id: 1 });
        expect(lines[0]!.timestamp).toBeTruthy();
    });

    it('genera un respaldo JSON completo y cierra el descriptor', async () => {
        const backupPath = path.join(tempDir, 'backup', 'games.json');
        const snapshot = {
            exportedAt: '2026-12-20T00:00:00.000Z',
            total: 2,
            games: [
                { id: 1, playerColor: 'white', aiDifficulty: 3, timeControl: '10+0' },
                { id: 2, playerColor: 'black', aiDifficulty: 6, timeControl: '5+3' },
            ],
        };

        await writeJsonBackup(backupPath, snapshot);

        const parsed = JSON.parse(await readFile(backupPath, 'utf8')) as typeof snapshot;
        expect(parsed).toEqual(snapshot);
    });
});
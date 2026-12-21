// Pruebas unitarias de H5.3 · Importar y exportar CSV (1.000 filas y errores línea por línea).
import { describe, expect, it } from 'vitest';
import { gamesToCsv, parseGameCsv } from '../../src/games/game.csv.ts';
import { INITIAL_FEN, type Game } from '../../src/games/game.model.ts';
import { parseCsvLine } from '../../src/shared/csv.ts';

describe('CSV de partidas de Rey Azul (H5.3)', () => {
    it('parsea y escapa correctamente campos con comas y comillas', () => {
        expect(
            parseCsvLine('1,white,4,"10+0","1. e4 e5, 2. Nf3 ""Italiana"""'),
        ).toEqual(['1', 'white', '4', '10+0', '1. e4 e5, 2. Nf3 "Italiana"']);
    });

    it('exporta partidas a CSV y conserva los campos al re-parsear', () => {
        const games: Game[] = [
            {
                id: 1,
                playerId: 1,
                playerColor: 'white',
                aiDifficulty: 5,
                timeControl: '10+0',
                status: 'in_progress',
                result: '*',
                fen: INITIAL_FEN,
                pgn: '1. e4 e5, 2. Nf3 Nc6',
                createdAt: '2026-12-20T00:00:00.000Z',
                updatedAt: '2026-12-20T00:00:00.000Z',
            },
        ];

        const csv = gamesToCsv(games);
        const result = parseGameCsv(csv);

        expect(result.errors).toEqual([]);
        expect(result.valid).toHaveLength(1);
        expect(result.valid[0]).toMatchObject({
            playerId: 1,
            playerColor: 'white',
            aiDifficulty: 5,
            timeControl: '10+0',
            pgn: '1. e4 e5, 2. Nf3 Nc6',
        });
    });

    it('importa 1.000 filas válidas y reporta errores línea por línea con exactitud', () => {
        const rows = ['playerId,playerColor,aiDifficulty,timeControl'];
        for (let i = 1; i <= 1000; i++) {
            const color = i % 2 === 0 ? 'white' : 'black';
            const difficulty = (i % 8) + 1;
            rows.push(`1,${color},${difficulty},10+0`);
        }
        // Línea 1002: color inválido
        rows.push('1,blue,3,10+0');
        // Línea 1003: dificultad fuera de rango (1..8)
        rows.push('1,white,99,10+0');

        const result = parseGameCsv(rows.join('\n'));

        expect(result.valid).toHaveLength(1000);
        expect(result.errors).toHaveLength(2);
        expect(result.errors[0]!.line).toBe(1002);
        expect(result.errors[1]!.line).toBe(1003);
    });
});
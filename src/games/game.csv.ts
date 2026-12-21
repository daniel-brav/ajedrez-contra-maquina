// Historia H5.3 · Importar y exportar partidas de Rey Azul en formato CSV.
// Valida cada fila con CreateGameInputSchema (Zod) y reporta errores línea por línea.
import { parseCsvLine, stringifyCsv } from '../shared/csv.ts';
import { CreateGameInputSchema, type CreateGameInput, type Game } from './game.model.ts';

export type CsvRowError = {
    line: number;
    message: string;
};

export type GameCsvImportResult = {
    valid: CreateGameInput[];
    errors: CsvRowError[];
};

const EXPORT_HEADERS = [
    'id',
    'playerId',
    'playerColor',
    'aiDifficulty',
    'timeControl',
    'status',
    'result',
    'fen',
    'pgn',
    'createdAt',
] as const;

/** Exporta una lista de partidas a texto CSV listo para descargar o abrir en Excel. */
export function gamesToCsv(games: readonly Game[]): string {
    const rows = games.map((game) => [
        game.id,
        game.playerId,
        game.playerColor,
        game.aiDifficulty,
        game.timeControl,
        game.status,
        game.result,
        game.fen,
        game.pgn,
        game.createdAt,
    ]);
    return stringifyCsv([EXPORT_HEADERS, ...rows]);
}

/**
 * Parsea un CSV de partidas y valida cada fila con Zod.
 * Encabezado requerido: `playerId,playerColor,aiDifficulty,timeControl` (opcionales: `fen,pgn`).
 * Devuelve por separado las filas válidas y los errores con número de línea exacto (1-based).
 */
export function parseGameCsv(csvText: string): GameCsvImportResult {
    const lines = csvText.replace(/^\uFEFF/, '').split(/\r?\n/);
    const valid: CreateGameInput[] = [];
    const errors: CsvRowError[] = [];

    if (lines.length === 0 || !lines[0]?.trim()) {
        errors.push({ line: 1, message: 'El archivo CSV está vacío.' });
        return { valid, errors };
    }

    const headers = parseCsvLine(lines[0]).map((h) => h.trim().toLowerCase());
    const col = {
        playerId: headers.indexOf('playerid'),
        playerColor: headers.indexOf('playercolor'),
        aiDifficulty: headers.indexOf('aidifficulty'),
        timeControl: headers.indexOf('timecontrol'),
        fen: headers.indexOf('fen'),
        pgn: headers.indexOf('pgn'),
    };

    if (
        col.playerId === -1 ||
        col.playerColor === -1 ||
        col.aiDifficulty === -1 ||
        col.timeControl === -1
    ) {
        errors.push({
            line: 1,
            message: 'Encabezado inválido. Se requiere: playerId,playerColor,aiDifficulty,timeControl.',
        });
        return { valid, errors };
    }

    for (let i = 1; i < lines.length; i++) {
        const rawLine = lines[i]!;
        if (!rawLine.trim()) continue;

        const lineNumber = i + 1; // Línea 1 es el encabezado
        const cells = parseCsvLine(rawLine);

        const rawPlayerId = cells[col.playerId]?.trim() ?? '';
        const rawDifficulty = cells[col.aiDifficulty]?.trim() ?? '';
        const rawFen = col.fen >= 0 ? cells[col.fen]?.trim() : '';
        const rawPgn = col.pgn >= 0 ? cells[col.pgn] ?? '' : '';

        const parsed = CreateGameInputSchema.safeParse({
            playerId: rawPlayerId === '' ? Number.NaN : Number(rawPlayerId),
            playerColor: cells[col.playerColor]?.trim() ?? '',
            aiDifficulty: rawDifficulty === '' ? Number.NaN : Number(rawDifficulty),
            timeControl: cells[col.timeControl]?.trim() ?? '',
            ...(rawFen ? { fen: rawFen } : {}),
            ...(rawPgn ? { pgn: rawPgn } : {}),
        });

        if (parsed.success) {
            valid.push(parsed.data);
        } else {
            const detail = parsed.error.issues.map((issue) => issue.message).join('; ');
            errors.push({ line: lineNumber, message: detail });
        }
    }

    return { valid, errors };
}
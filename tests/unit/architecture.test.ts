// Prueba de arquitectura · Screaming architecture (H2.1).
//
// La estructura de src/ debe "gritar" de qué trata Rey Azul: una carpeta por funcionalidad
// del negocio en inglés y plural (src/games, src/moves, src/engines, src/players, src/openings),
// no por capa técnica (src/controllers, src/models, src/services…).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = path.resolve(import.meta.dirname, '../../src');
const TECHNICAL = new Set([
  'controllers',
  'controller',
  'models',
  'model',
  'services',
  'service',
  'routes',
  'views',
  'repositories',
  'utils',
  'helpers',
  'lib',
  'server',
  'web',
  'frontend',
  'backend',
  'components',
]);
const NOT_FEATURES = new Set(['app', 'shared']);
const EXPECTED_FEATURES = ['engines', 'games', 'moves', 'openings', 'players'];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    return statSync(full).isDirectory() ? files(full) : full.endsWith('.ts') ? [full] : [];
  });
}

/** Imports locales de un archivo, resueltos a rutas absolutas. */
function localImports(file: string): string[] {
  const code = readFileSync(file, 'utf8');
  return [...code.matchAll(/from\s+['"](\.{1,2}\/[^'"]+)['"]/g)].map((m) =>
    path.resolve(path.dirname(file), m[1]!),
  );
}

const topFolders = readdirSync(SRC).filter((name) => statSync(path.join(SRC, name)).isDirectory());
const features = topFolders.filter((name) => !NOT_FEATURES.has(name)).sort();

describe('Screaming architecture · Rey Azul', () => {
  it('src/ se organiza por funcionalidades del negocio, no por capas técnicas', () => {
    const technical = topFolders.filter((name) => TECHNICAL.has(name.toLowerCase()));
    expect(
      technical,
      `Mueve el código de ${technical.join(', ')} a la carpeta de su funcionalidad`,
    ).toEqual([]);
  });

  it('las funcionalidades principales de Rey Azul existen y src/tasks fue reemplazada', () => {
    expect(features).not.toContain('tasks');
    for (const expected of EXPECTED_FEATURES) {
      expect(features).toContain(expected);
    }
  });

  it('todas las carpetas de funcionalidades se nombran en inglés y en plural', () => {
    const invalidNames = features.filter((name) => !/^[a-z]+s$/.test(name));
    expect(
      invalidNames,
      `Las carpetas de dominio deben ir en inglés minúsculas y plural: ${invalidNames.join(', ')}`,
    ).toEqual([]);
  });

  it('src/shared no depende de ninguna funcionalidad', () => {
    const shared = path.join(SRC, 'shared');
    const violations = files(shared).flatMap((file) =>
      localImports(file)
        .filter((target) => !target.startsWith(shared + path.sep))
        .map((target) => `${path.relative(SRC, file)} → ${path.relative(SRC, target)}`),
    );
    expect(violations).toEqual([]);
  });

  it('las funcionalidades no dependen de src/app', () => {
    const app = path.join(SRC, 'app');
    const violations = features.flatMap((feature) =>
      files(path.join(SRC, feature)).flatMap((file) =>
        localImports(file)
          .filter((target) => target.startsWith(app + path.sep))
          .map((target) => `${path.relative(SRC, file)} → ${path.relative(SRC, target)}`),
      ),
    );
    expect(violations).toEqual([]);
  });

  it.each(features)('la funcionalidad "%s" define su modelo (*.model.ts)', (feature) => {
    const models = files(path.join(SRC, feature)).filter((file) => file.endsWith('.model.ts'));
    expect(models.length).toBeGreaterThan(0);
  });
});
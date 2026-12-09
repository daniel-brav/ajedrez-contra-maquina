# Arquitectura · Screaming architecture

**Rey Azul** usa **screaming architecture** (arquitectura que grita): al abrir `src/` se entiende de inmediato que el producto es una plataforma de ajedrez contra la máquina inspirada en Lichess, con partidas, jugadas, motor de IA, jugadores y aperturas. Cada carpeta de primer nivel es una **funcionalidad del negocio** en inglés y en plural, y agrupa todo lo que necesita: modelo y validación, consultas SQL parametrizadas, rutas HTTP, cliente de API y vista/pantalla.

> El término viene de Robert C. Martin: así como el plano de una casa "grita" *cocina*, *dormitorio*, *baño*, la estructura de un sistema debe gritar *games*, *moves*, *engines*, *players*, *openings*, no *controllers*, *models*, *services*.

## Estructura de Rey Azul

```text
src/
├── games/                   partidas contra la máquina (entidad principal), FEN, PGN, estado y resultado
│   ├── game.model.ts        tipos estrictos + esquemas de validación Zod
│   ├── game.repository.ts   SQL escrito a mano y parametrizado ($1, $2...)
│   ├── game.routes.ts       endpoints HTTP CRUD de partidas
│   ├── game.api.ts          llamadas del frontend a /api/games
│   └── game.view.ts         pantalla/interfaz del tablero y gestión de partidas
├── moves/                   historial y registro de jugadas (SAN, UCI, FEN posterior, tiempo de reflexión)
│   ├── move.model.ts
│   ├── move.repository.ts
│   ├── move.routes.ts
│   ├── move.api.ts
│   └── move.view.ts
├── engines/                 configuración y niveles de dificultad de la IA (1..8), ELO estimado y profundidad
│   ├── engine.model.ts
│   ├── engine.repository.ts
│   ├── engine.routes.ts
│   ├── engine.api.ts
│   └── engine.view.ts
├── players/                 jugadores registrados / invitados y valoración ELO
│   ├── player.model.ts
│   ├── player.repository.ts
│   ├── player.routes.ts
│   ├── player.api.ts
│   └── player.view.ts
├── openings/                catálogo de aperturas de ajedrez (códigos ECO, nombres y secuencias UCI)
│   ├── opening.model.ts
│   ├── opening.repository.ts
│   ├── opening.routes.ts
│   ├── opening.api.ts
│   └── opening.view.ts
├── shared/                  infraestructura técnica reutilizable sin reglas de negocio
│   ├── config.ts  db.ts  logger.ts  http-client.ts  operation-log.ts
│   ├── structures/          estructuras de datos propias (E3)
│   └── algorithms/          algoritmos propios / motor de búsqueda (E4)
└── app/                     arranque y composición de la aplicación
    ├── server.ts            arranca el servidor HTTP y maneja señales (SIGINT, SIGTERM)
    ├── create-app.ts        monta los routers de cada funcionalidad bajo /api/*
    └── web/                 index.html, main.ts, styles.css
```

## Cómo se ve en Rey Azul

Al inspeccionar `src/`, el dominio queda explícito sin abrir un solo archivo:

```text
src/
├── games/      creación, consulta, actualización y cierre de partidas contra la IA
├── moves/      secuencia de jugadas de cada partida y estado del tablero tras cada movimiento
├── engines/    perfiles y niveles de dificultad del motor de ajedrez
├── players/    perfiles de jugadores/invitados y puntuación ELO
├── openings/   repertorio y clasificación de aperturas ECO
├── shared/
└── app/
```

En lugar de repartir una partida entre `controllers/gameController.ts`, `models/gameModel.ts` y `services/gameService.ts`, todo lo de `games` vive cohesionado en `src/games/`.

## Reglas

| Regla | Por qué |
| --- | --- |
| Una carpeta por funcionalidad, con nombre del negocio en inglés y en plural (`games`, `moves`, `engines`, `players`, `openings`) | La estructura refleja el dominio de ajedrez del producto |
| Cada funcionalidad tiene su `*.model.ts` | Sus tipos y esquemas son el contrato entre API, base de datos y pantalla |
| Prohibidas en `src/` las carpetas por capa técnica: `controllers`, `models`, `services`, `routes`, `views`, `utils`, `lib`, `server`, `web` | Evita fragmentar una misma funcionalidad en múltiples carpetas genéricas |
| `shared/` no importa nada de ninguna funcionalidad | La capa compartida permanece desacoplada de las reglas de negocio |
| Las funcionalidades no importan nada de `app/` | `app/` orquesta y monta las funcionalidades, nunca al revés |
| Una funcionalidad puede usar otra solo a través de su `*.model.ts` o su repositorio | Mantiene las dependencias explícitas y controladas |
| Las migraciones viven en `db/migrations/` | Garantiza un orden secuencial y reproducible del esquema en PostgreSQL |

`tests/unit/architecture.test.ts` comprueba estas reglas en cada ejecución de pruebas y en la CI. Si se introduce una carpeta técnica prohibida en `src/`, la prueba falla.

## Cómo agregar o extender una funcionalidad

1. Crea o ubica la carpeta de dominio en `src/<funcionalidad>/` (por ejemplo `src/games/`).
2. Define tipos y esquemas Zod en `<funcionalidad>.model.ts` (`import type` para tipos).
3. Agrega o actualiza la migración correspondiente en `db/migrations/` (sin modificar `001_init.sql`).
4. Escribe las consultas SQL manuales y parametrizadas en `<funcionalidad>.repository.ts`.
5. Expone los endpoints en `<funcionalidad>.routes.ts` y móntalos en `src/app/create-app.ts`: `app.use('/api/<funcionalidad>', ...)`.
6. Conecta el consumo desde el frontend en `<funcionalidad>.api.ts`, `<funcionalidad>.view.ts` y `src/app/web/main.ts`.
7. Agrega pruebas unitarias, de integración o E2E en `tests/`.

## Diagrama

```mermaid
flowchart LR
  U[Navegador] -->|HTTP| W[app/web<br/>main.ts]
  W --> V[funcionalidad/*.view.ts<br/>*.api.ts]
  V -->|fetch /api| R[funcionalidad/*.routes.ts]
  R --> P[funcionalidad/*.repository.ts]
  P -->|SQL parametrizado| D[(PostgreSQL)]
  R -. usa .-> S[shared/<br/>structures · algorithms · logger]
```
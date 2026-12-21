# PRD · <Nombre de tu producto>

> Documento de requisitos del producto (Product Requirements Document).
> Complétalo en el Sprint 0 (historia H0.3) y pide la aprobación del profesor en un Issue.
> Cada requisito funcional (RF) se convierte en un Issue con la plantilla "Historia de usuario".

| Campo | Valor |
| --- | --- |
| Alumno |daniel bravo |
| Proyecto n.º |29 |
| Sitio de referencia |lichess |
| Compañero revisor |mariangel cardona |
| URL desplegada | (se completa en el Sprint 5) |

## 1. Problema

¿Qué problema real resuelve y a quién le duele? (3 a 5 líneas)
Los jugadores casuales, estudiantes y aficionados al ajedrez que quieren echar una partida rápida o practicar aperturas y tácticas sin distracciones suelen toparse con plataformas saturadas de menús, cuentas obligatorias, sistemas de ranking o pantallas de registro y donaciones que frenan el acceso inmediato. Esto afecta sobre todo a quienes juegan en ratos libres desde computadora o teléfono y buscan entrar directo al tablero sin fricción. **Rey Azul** resuelve este problema ofreciendo una experiencia web directa, ligera y sin cuentas donde se puede elegir modo de juego y empezar a jugar de inmediato.

## 2. Usuarios

**Usuario principal:** Jugador casual o estudiante de ajedrez que quiere practicar o jugar partidas rápidas sin crear cuenta ni navegar por menús complejos; accede tanto desde computador de escritorio (1280 px) como desde teléfono móvil (375 px)[cite: 6, 8].
- **Usuario secundario:** Aficionado o compañero de práctica que entra a probar jugadas, jugar contra la máquina o compartir una sala/partida rápida desde navegador web en escritorio o móvil[cite: 6, 8].

## 3. Objetivo y métrica de éxito

Permitir que un jugador entre a **Rey Azul**, elija su modo de juego y realice su primera jugada en el tablero en menos de 15 segundos desde la carga inicial, manteniendo un rendimiento ágil (puntaje Lighthouse alto) y diseño adaptable en escritorio y móvil[cite: 6, 8].

## 4. Alcance del MVP

Entre 5 y 8 funcionalidades que SÍ entran este semestre.

1. Landing / inicio con la identidad de **Rey Azul** y acceso directo a modos de juego sin registro[cite: 6, 8].
2. Selector de modos de juego (contra la máquina / en línea por sala / configuración básica)[cite: 6, 8].
3. Tablero interactivo de ajedrez adaptable a 1280 px y 375 px con validación de jugadas legales[cite: 8].
4. Motor / rival automático contra la máquina con niveles o tiempos de respuesta claros.
5. Control de partida (reiniciar, rendirse/nueva partida, indicador de turno y estado de jaque/mate/tablas).
6. Historial básico de movimientos (PGN/notación o lista de jugadas) durante la partida.
7. Persistencia local o en base de datos del estado/historial de partidas según el avance de los sprints del proyecto.

### Funcionalidades → carpetas de `src/` (screaming architecture)

Cada funcionalidad del alcance será una carpeta en `src/`. 

| Funcionalidad | Carpeta |
| --- | --- |
| Modos de juego y configuración de partida | `src/modes` |
| Tablero y validación de reglas de ajedrez | `src/boards` |
| Partidas y control de turnos/estado | `src/games` |
| Motor / rival automático contra la máquina | `src/engines` |
| Movimientos e historial de jugadas | `src/moves` |
| Salas rápidas por código | `src/rooms` |

## 5. Fuera de alcance

Lo que NO vas a construir.

- Registro de usuarios, inicio de sesión ni gestión de perfiles o contraseñas.
- Pasarelas de pago, suscripciones o pantallas de donación.
- Torneos masivos, suizos o eventos multijugador a gran escala.
- Sistema global de ELO/ranking competitivo ni tablas de clasificación públicas.
- Chat social, foros, clubes o mensajería entre usuarios.
- Variantes especiales de ajedrez (como Horda, Chess960 o Rey de la colina); solo ajedrez clásico estándar.

## 6. Requisitos funcionales

| ID | Requisito | Prioridad (alta, media, baja) |
| --- | --- | --- |
| RF-01 | El sistema debe permitir acceder directamente a la pantalla inicial y elegir el modo de juego sin requerir registro ni inicio de sesión. | alta |
| RF-02 | El sistema debe renderizar un tablero interactivo de ajedrez (8x8) y validar únicamente movimientos legales según las reglas oficiales del ajedrez clásico (incluyendo enroque, captura al paso y coronación). | alta |
| RF-03 | El sistema debe permitir iniciar una partida contra la máquina, respondiendo automáticamente con jugadas válidas tras cada turno del usuario. | alta |
| RF-04 | El sistema debe controlar el estado completo de la partida, indicando el turno activo y detectando automáticamente jaque, jaque mate, ahogado y tablas. | alta |
| RF-05 | El sistema debe mostrar en tiempo real la lista o historial de movimientos realizados durante la partida en curso. | media |
| RF-06 | El sistema debe ofrecer controles de partida para reiniciar el tablero, rendirse o iniciar una nueva partida en cualquier momento. | media |
| RF-07 | El sistema debe permitir crear o unirse a una sala rápida mediante un código compartido para jugar contra otro rival sin cuenta. | media |
| RF-08 | El sistema debe conservar el estado o historial de partidas finalizadas para poder consultarlas posteriormente sin bloquear la interfaz. | baja |

## 7. Requisitos no funcionales

- Responsive, móvil primero (375 px y 1280 px).
- Lighthouse ≥ 90 en Accesibilidad y Buenas prácticas.
- 0 errores en la consola del navegador.
- Funciona con 10.000 registros sin congelarse.

## 8. Modelo de datos

Diagrama entidad-relación y tablas PostgreSQL con tipos, claves y restricciones.
GitHub dibuja diagramas Mermaid; edita este ejemplo:

```mermaid
erDiagram
  CLIENTE ||--o{ PEDIDO : hace
  PEDIDO ||--|{ LINEA_PEDIDO : contiene
  PRODUCTO ||--o{ LINEA_PEDIDO : aparece_en
  CLIENTE {
    int id PK
    text nombre
    text telefono
  }
  PEDIDO {
    int id PK
    int cliente_id FK
    timestamptz creado_en
  }
```

## 9. Reto técnico distintivo

El que te tocó en el catálogo y cómo piensas resolverlo.

Construir un rival de ajedrez contra la máquina con validación estricta de jugadas legales, evaluación de posiciones y búsqueda con **Minimax y poda alfa-beta** (apoyado en estructuras de datos y algoritmos propios en `src/engines` y `src/boards`), manteniendo la interfaz fluida sin congelar el hilo principal del navegador y guardando el historial de partidas en **PostgreSQL**. Para resolverlo, separaré la lógica de generación de movimientos, evaluación y búsqueda en módulos claros y bien tipados, probaré casos borde del tablero (jaques, mates, tablas, enroque, captura al paso y coronación) y mediré tiempos de respuesta y carga con conjuntos amplios de registros.

## 10. Riesgos y preguntas abiertas

- **Complejidad y tiempo de respuesta del motor contra la máquina:** si la profundidad de búsqueda con Minimax y poda alfa-beta crece sin un límite claro o sin optimizar la evaluación de jugadas, la respuesta del rival puede sentirse lenta en partidas avanzadas.
- **Manejo de reglas especiales de ajedrez:** casos como enroque bajo amenaza, captura al paso, coronación de peón, ahogado o repetición requieren pruebas unitarias/de tablero exhaustivas para evitar estados inválidos.
- **Rendimiento con alto volumen de registros:** cumplir el requisito no funcional de trabajar con 10.000 registros sin congelar la interfaz exige paginación, consultas eficientes en PostgreSQL y renderizado limpio sin bloqueos.
- **Pregunta abierta — Alcance real de salas (`src/rooms`):** ¿en el MVP final las salas rápidas funcionarán de forma local/simulada entre pestañas o requerirán sincronización en tiempo real mediante backend/WebSockets?
- **Pregunta abierta — Persistencia entre sprints:** ¿qué parte del estado de partida se guardará primero en memoria/almacenamiento local antes de conectar o sincronizar con PostgreSQL?

# 11. Diagrama de Entidad-Relación
![Diagrama Ajedrez Contra la Maquina](img/diagram.png)
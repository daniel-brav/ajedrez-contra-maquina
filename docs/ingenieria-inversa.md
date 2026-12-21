# Ingeniería inversa · <Sitio de Lichess>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

- - **Etiquetas semánticas:** Usa `<header>` para la cabecera superior y `<nav>` para la barra de navegación. Le faltan etiquetas semánticas más claras en secciones internas (como `<aside>` para los paneles laterales y `<footer>` en la vista de juego), ya que apoya gran parte de la estructura en `<div>` y etiquetas propias del tablero (`<cg-board>`).
- **Organización del Layout:** Combina **CSS Grid** para distribuir el tablero y los paneles laterales en pantallas grandes (y pasar a una columna en pantallas pequeñas como 375 px) con **Flexbox** para alinear barras, botones y controles internos.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | Azul de acción/enlaces (`#3692e7` aprox., visible en "REGISTRARSE" y "Acerca de Lichess...") y acento cálido en "DONAR" |
| Color de fondo | #161512 |
| Tipografía de títulos | Noto Sans |
| Tipografía de texto | Noto Sans |
| Tamaño base del texto | 13.5146px |
| Espaciado típico | `margin-bottom: 15px` en el bloque inspeccionado (`padding: 0`) |
| Radio de bordes | 0 |

## 3. Red (pestaña Network → Fetch/XHR)

- ¿Qué peticiones hace al cargar? ¿A qué URL?
 Al revisar la pestaña Network con el filtro Fetch/XHR activo en lichess.org, no se muestran peticiones Fetch/XHR registradas en ese instante (mientras el resto de recursos/conexiones aparecen en la línea de tiempo o bajo otros tipos como Socket/WebSockets y recursos estáticos).

- ¿Qué formato tienen los datos (JSON)? Pega un ejemplo resumido.
Al no haberse capturado una respuesta Fetch/XHR en ese momento, no hubo payload JSON de Fetch/XHR que inspeccionar en esa captura (las actualizaciones en vivo de Lichess suelen viajar por canal de socket o carga inicial de página).

- ¿Qué pasa en la red cuando filtras o buscas?
Comportamiento al filtrar o buscar: Al usar el buscador o cambiar de vista/pestaña, se generan nuevas peticiones o mensajes según la acción realizada; si se deja Fetch/XHR marcado, solo se listarán las peticiones de ese tipo.

## 4. Estado (pestaña Application)

- ¿Qué guarda en la URL (parámetros)?
Observa la barra de direcciones (en tu captura anterior de inicio era lichess.org/es, y en la partida era lichess.org/game/3phG8kbC—ahí la ruta lleva el idioma o el identificador de la partida/sección; en la vista inicial de Lichess normalmente no hay parámetros ?clave=valor, sino la ruta misma).

- ¿Qué guarda en cookies y localStorage?
En el menú izquierdo despliega Cookies y Local Storage ([https://lichess.org](https://lichess.org)) para ver qué claves guarda tu navegador (por ejemplo, ajustes visuales, preferencias o datos de sesión).

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | 94 | 97 |
| Accesibilidad | 77 | 96 |
| Buenas prácticas | 100 | 96 |

## 6. Hallazgos

| # | Hallazgo | Captura |

| --- | --- | --- |

| 1 |semantica web mixta |![alt text](img/image1.png)
| 2 | Layout responsivo con CSS Grid y Flexbox (1280 px / 375 px). |(![layout grid y flexbox](img/image2.png)) |
| 3 | Estilos: fondo #161512, texto rgb(186, 186, 186) y Noto Sans. | ![colores tipografia](img/image3.png) |
| 4 | Variables CSS y atributos dinámicos (data-theme, --ui-roundness). | ![variables CCS](img/image4.png) |
| 5 | Ausencia de tráfico HTTP mediante Fetch/XHR en la instantánea. | ![filtro Fetch/XHR](img/image5.png) |
| 6 | Comunicación interactiva en tiempo real vía WebSockets. | ![conexion socket](img/image6.png) |
| 7 | Contexto reflejado en URL (ej. /es, /game/<id>) y DOM. | ![estado URL y DOM](img/image7.png) |
| 8 | Persistencia de datos mediante Local Storage y Cookies. | ![almacenamiento](img/image8.png) |
| 9 | Métricas estables en auditoría Lighthouse Desktop. | ![lighthouse desktop](img/image9.png) |
| 10 | Áreas de mejora identificadas en Lighthouse Mobile. | ![lighthouse mobile](img/image10.png) |

## 7. Tres mejoras que hice en mi versión (H1.3)

1.Subir el puntaje de SEO (90 vs. 96–97 en tus otras métricas): Revisar en Lighthouse los puntos de SEO (metadatos, jerarquía de encabezados y textos alternativos/enlaces) para acercarlo al resto de categorías.
2.Pulir los 4 puntos pendientes en Accesibilidad y Buenas Prácticas (ambos en 96): Corregir los avisos menores de Lighthouse (como contraste de textos secundarios o foco/semántica) para apuntar al 100.
3.Pulir los 4 puntos pendientes en Accesibilidad y Buenas Prácticas (ambos en 96): Corregir los avisos menores de Lighthouse (como contraste de textos secundarios o foco/semántica) para apuntar al 100.

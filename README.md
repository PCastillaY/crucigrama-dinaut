# El expediente — Crucigrama DINAUT

Invitación interactiva para el jueves 17 de diciembre de 2026. Next.js App Router, React y TypeScript, preparada para Vercel.

El jugador resuelve ocho pistas, transcribe manualmente las nueve letras de referencia en un mensaje de trece posiciones y solicita revelar la invitación. El servidor exige que **el crucigrama y el mensaje** sean correctos. La hora, dirección y ubicación permanecen por confirmar.

## Ejecutar

Requisitos: Node.js 22 y npm.

```sh
npm ci
npm run dev
```

Abrir http://localhost:3000.

```sh
npm test
npm run typecheck
npm run build
npm start
```

## Publicar en Vercel

1. Importar el repositorio `PCastillaY/crucigrama-dinaut`.
2. Seleccionar **Next.js**, directorio raíz `./`, Node.js **22.x**.
3. Usar instalación `npm ci` y compilación `npm run build`. Mantener el directorio de salida predeterminado de Next.js.
4. Elegir `main` como rama de producción y desplegar.

`vercel.json` especifica el framework y la compilación. No usar exportación estática: `/api/check` necesita una función de servidor. Si el proyecto ya está conectado a Vercel, un commit en la rama de producción provoca un despliegue automático según la configuración de esa integración.

## Editar el crucigrama con Excel o Sheets

El archivo fuente es [content/Crucigrama.xlsx](content/Crucigrama.xlsx). Se reconstruyó a partir de la imagen suministrada. Se puede abrir en Excel, o importar en Google Sheets y descargar nuevamente como **Microsoft Excel (.xlsx)**.

- Hoja `Hoja1`.
- `A3:A6`: pistas verticales, y `B3:B6`: números.
- `A8:A11`: pistas horizontales, y `B8:B11`: números.
- `D2:Q12`: letras del tablero. Las posiciones vacías no son campos del juego.
- Nueve casillas amarillas: una letra más su referencia, por ejemplo `T3`. También se admite solo `T`; las referencias de la aplicación están en `layout.json`, no se deducen del color.
- `C15:P16`: vista del mensaje y secuencia de referencia para quien edita. La fila de letras usa fórmulas vinculadas al tablero; no se entrega como respuesta al jugador.

Para cambiar textos o letras sin mover palabras, basta reemplazar el XLSX en GitHub, conservando el nombre y la hoja. Vercel lo lee **durante cada compilación** y genera su contenido. No hay que ejecutar Python ni instalar Excel en Vercel. No existe conexión en vivo a Google Sheets en esta versión.

### Si mueves, agregas o alargas palabras

Editar también [content/layout.json](content/layout.json). Cada palabra declara:

| Campo | Ejemplo | Significado |
| --- | --- | --- |
| id | v1 | Identificador único |
| direction | down / across | Vertical / horizontal |
| clueCell | A3 | Celda que contiene la pregunta |
| numberCell | B3 | Celda del número visible |
| start | D5 | Primera letra |
| length | 7 | Número de letras |

`bounds` delimita la zona del tablero. `secretCells` relaciona los números 1 a 9 con sus celdas. `messageGroups` define los números, en orden, de cada palabra del mensaje. Esta definición explícita permite conservar las palabras contiguas de la imagen sin unirlas por error.

La fila 16 del Excel sirve como referencia visual. Si cambias el orden del mensaje, actualiza también `messageGroups`. El color amarillo es visual: para cambiar una referencia, actualiza `secretCells`.

La compilación rechaza pistas vacías, letras faltantes, celdas con varias letras, letras huérfanas dentro del tablero, referencias secretas inválidas y palabras superpuestas en la misma dirección. El identificador de la partida cambia cuando cambia el contenido, evitando reutilizar progreso de otro tablero.

## Datos de la fiesta

Editar [content/event.json](content/event.json):

- `date`: fecha ISO, actualmente `2026-12-17`.
- `time`: texto de hora, o `null`.
- `address`: dirección, o `null`.
- `mapsUrl`: enlace HTTPS de Google Maps, o `null`.
- `title` y `note`: textos de la invitación.
- `timeZone`: `America/Lima`.

Para mantener hora, dirección y enlace fuera del repositorio público, configurar en Vercel las variables de entorno **EVENT_TIME**, **EVENT_ADDRESS** y **EVENT_MAPS_URL**, y volver a desplegar. Tienen prioridad sobre el JSON. No usar el prefijo `NEXT_PUBLIC_`.

Si no hay dirección o mapa, se muestran como pendientes. El enlace de Maps solo aparece cuando existe una URL HTTPS de Google admitida.

## Módulos

| Ruta | Responsabilidad |
| --- | --- |
| content/ | Hoja fuente, distribución y evento |
| scripts/prepare-content.mjs | Lectura de XLSX y generación validada |
| lib/puzzle.mjs | Compilación, normalización y comprobación |
| lib/server-puzzle.ts | Contenido y datos de la fiesta solo en servidor |
| app/api/check/route.ts | Revisión de respuestas y desbloqueo |
| components/crossword-game.tsx | Tablero, pistas, mensaje, teclado y progreso |
| components/invitation-dialog.tsx | Popup accesible y enlace de Maps |
| app/globals.css | Diseño adaptable de misterio |
| tests/puzzle.test.mjs | Reglas del juego y consistencia con la referencia |

## Uso y límites

- La interfaz detecta Android, iOS e iPadOS y conserva la adaptación por tamaño de pantalla. Incluye márgenes seguros para notch, controles táctiles y altura del diálogo ajustada al teclado.
- Tras resolver el juego, **Descargar invitación** genera una tarjeta PNG con los datos actuales, incluyendo dirección y URL de Maps cuando se configuren en `content/event.json`. La imagen se crea en el dispositivo.
- El navegador controla la carpeta de destino. Cuando admite compartir archivos, se ofrece **Guardar o compartir imagen** (en iOS permite guardar en Fotos o Archivos). El enlace de Maps dentro del PNG es texto, no un enlace interactivo.

- El mensaje **no se rellena automáticamente**.
- Se admiten mayúsculas, minúsculas y letras sin tilde. Ñ se trata como N.
- Las flechas mueven el foco, Espacio/Enter alterna dirección en cruces y Retroceso permite volver. También se puede pegar una palabra.
- El progreso se guarda solo en el navegador. No se recopilan nombres ni resultados.
- La invitación aparece en un diálogo con cierre, Escape y contención del foco.
- El diseño discreto y `noindex` no son autenticación. Cualquier persona con el enlace puede jugar. El repositorio es público, por lo que su XLSX y respuestas también lo son. Para restringir a personas concretas, se necesita un módulo adicional de acceso y un origen privado de respuestas.
- La lectura de la hoja ocurre al compilar. Las modificaciones requieren un nuevo despliegue.


# Nucita · Un año juntos ♡

**Versión 1.0.0 — primer aniversario: 9 de diciembre de 2026.**

Un juego de plataformas 2D original, hecho para dos personas: un valle al atardecer, doce meses de camino y una carta al final. Los gráficos y la música se generan en el propio juego. Las fotos originales no se publican en el repositorio; se usan como referencia visual para los personajes dibujados en píxeles.

## Qué incluye

- Inicio, selección de personaje, instrucciones, pausa, volumen, idioma español/inglés y pantalla completa.
- **Ella:** “Mi princesita chiquita de ojitos cafés”, con rizos y vestido negro.
- **Él:** “Mi bebé chiquito”, con gorra, camiseta azul y pantalón claro.
- Un nivel continuo de 20 480 unidades, 12 banderas, 120 corazones, plataformas, regalos y pequeños obstáculos. Sin vidas limitadas ni reloj.
- Guardado local al llegar a las banderas y durante la partida. Las caídas conservan los corazones.
- Un túnel junto al letrero **TE AMO**, cerca de la cuarta bandera. Dentro aparece él animado: 100 frases, reproducción secuencial, búsqueda y diez regalos que permiten saltar entre grupos de idiomas.
- Carta final preparada para insertar tu mensaje. Por ahora muestra un marcador de sorpresa pendiente.
- Controles de teclado y controles táctiles con varios dedos a la vez.
- APK Android con los mismos recursos incluidos, sin conexión, anuncios, cuentas ni permisos de cámara o ubicación.

Las frases del túnel son **diálogos escritos**; la versión 1.0 no contiene voces grabadas en 100 idiomas. La música y los efectos son sintetizados. Las variantes lingüísticas están documentadas en [IDIOMAS.md](IDIOMAS.md).

## Abrir en Visual Studio Code

Necesitas Node.js 20 o posterior. El proyecto web no tiene dependencias externas: no hace falta `npm install`.

Si ya tienes la carpeta del repositorio en tu equipo, ábrela en VS Code y usa su terminal:

```bash
git switch main
git pull origin main
npm run dev
```

Abre **http://localhost:5173**. Guarda los archivos y recarga la página para ver los cambios. Si tienes trabajo local sin confirmar, guárdalo con un commit antes de hacer `pull`.

Si todavía no tienes una copia local:

```bash
git clone https://github.com/VMTTRUJILLO/Nucita.git
cd Nucita
code .
npm run dev
```

No abras `index.html` con doble clic: los módulos JavaScript y el JSON necesitan el servidor HTTP.

## Probar desde el celular

Con PC y celular en la misma red Wi-Fi, ejecuta `npm run dev` en el PC. Busca su IPv4 con `ipconfig` y abre `http://IP_DEL_PC:5173` en el celular. Windows puede pedir que permitas Node en la red privada. También funciona una publicación HTTPS de la carpeta `dist/`. Se recomienda orientación horizontal; la web permite vertical.

| Acción | PC | Celular |
| --- | --- | --- |
| Mover | A / D o ← / → | Botones de izquierda/derecha |
| Saltar | Espacio, W o ↑ | Botón grande de salto |
| Entrar al túnel / interactuar | E, S o ↓ | Corazón o botón Entrar |
| Pausa | Escape o botón de pausa | Botón de pausa |

La música comienza después de una interacción y de activar el sonido. El volumen no usa archivos o servicios externos.

## Poner tu mensaje final

Edita **[web/config.js](web/config.js)**. En `finalMessage.es`, escribe entre las comillas invertidas:

```js
finalMessage: {
  es: `Aquí va tu carta.

Puedes separar los párrafos así.`,
  en: ``,
},
```

Si dejas el inglés vacío, se muestra la carta en español. El contenido se inserta como texto, no como HTML. Los apodos y las fechas también están en este archivo. Después reconstruye la web o el APK para incluir los cambios.

## Compilar la web

```bash
npm test
npm run build
```

Publica el contenido de `dist/` en un alojamiento estático. Las rutas son relativas, compatibles con subcarpetas como `/Nucita/`.

La configuración `.openai/hosting.json` identifica la vista web de esta versión. Su audiencia inicial es privada. La publicación de GitHub Pages es independiente: para activarla elige **Settings → Pages → Source: GitHub Actions**, crea la variable de repositorio **ENABLE_PAGES=true** y ejecuta el flujo “Web y APK de Nucita”. El flujo deja desactivado ese despliegue mientras no exista esa configuración.

## APK Android en cada versión

Cada `push` a `main` ejecuta **[Web y APK de Nucita](https://github.com/VMTTRUJILLO/Nucita/actions/workflows/build.yml)**. Cuando termine:

1. Abre la ejecución verde de GitHub Actions.
2. En **Artifacts**, descarga **Nucita-web-y-APK** (requiere iniciar sesión en GitHub).
3. Descomprime el ZIP: incluye el APK y una copia de la web.
4. Copia el APK al Android, ábrelo y autoriza la instalación desde la aplicación que lo está abriendo si Android lo solicita.

**Android 8 o superior, con Android System WebView actualizado.** El APK abre en horizontal. Es una compilación de prueba firmada con una clave de depuración, no una publicación de Play Store. GitHub conserva el artefacto durante 90 días. Descárgalo para conservarlo.

Las compilaciones de prueba hechas en máquinas distintas pueden tener firmas distintas. En ese caso Android exige desinstalar la anterior antes de instalar la nueva, lo que elimina el progreso local. Para actualizaciones permanentes sin desinstalar, habrá que configurar una firma privada estable antes de distribuir la versión definitiva. Nunca subas un `.jks` o `.keystore` al repositorio público.

Para compilar localmente con Android Studio (abre la carpeta `android`) o con JDK 17 y SDK Android 35:

```bash
npm run android:sync
cd android
```

En Windows:

```powershell
.\gradlew.bat assembleDebug
```

En macOS/Linux:

```bash
./gradlew assembleDebug
```

Salida: `android/app/build/outputs/apk/debug/app-debug.apk`. `android:sync` copia la web actual al APK; ejecútalo de nuevo después de modificar la carta o el juego. La primera compilación necesita Internet para descargar las herramientas; el juego instalado funciona sin Internet.

## Estructura

| Archivo | Función |
| --- | --- |
| `web/config.js` | Apodos, fechas y carta |
| `web/src/game.js` | Física, nivel y guardado de la partida |
| `web/src/render.js` | Personajes y paisajes originales en Canvas |
| `web/src/app.js` | Menús, teclado, táctil y diálogo de 100 idiomas |
| `web/src/audio.js` | Música original y efectos |
| `web/src/i18n.js` | Traducciones de la interfaz |
| `web/assets/love-phrases.json` | Las 100 expresiones |
| `android/` | Aplicación nativa que contiene la web |
| `tests/` | Física, guardado, túnel y recorrido completo |

## Validación

`npm test` comprueba los 100 idiomas únicos, saltos con ambos personajes, caídas, datos de guardado inválidos, apertura única de regalos, entrada/salida del túnel y un recorrido completo mediante movimiento y saltos. No usa teletransporte en el recorrido. El APK se debe probar también en el celular de destino; una compilación correcta no sustituye esa prueba.

Para una siguiente versión, actualiza `package.json` y `STORY.version` en `web/config.js`. El nombre de versión Android y su código se derivan de `package.json`.

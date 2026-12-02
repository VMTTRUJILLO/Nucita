# Nucita · Un año juntos ♡

**Versión 1.3.0 — primer aniversario: 9 de diciembre de 2026.**

Un juego de plataformas 2D original, hecho para dos personas: doce meses de camino por Rivera, unas termales y un mirador en las montañas, con una carta al final. Los gráficos y los efectos se generan en el propio juego; la canción oficial viene incluida. Las fotos originales no se publican en el repositorio; se usan como referencia visual para los personajes dibujados en píxeles.

## Qué incluye

- Inicio, selección de personaje, instrucciones, pausa, volumen, idioma español/inglés y pantalla completa.
- **Ella:** “Mi princesita chiquita de ojitos cafés”, con rizos y vestido negro.
- **Él:** “Mi bebé chiquito”, con gorra, camiseta azul y pantalón claro.
- Cinemática de 19 segundos al empezar: un encuentro ficticio en las fiestas de agosto de Rivera, baile, beso y «¿Recuerdas que así fue como comenzó todo?». Se puede pausar o saltar.
- Un nivel continuo de 20 480 unidades, 12 banderas y 120 corazones. La dificultad aumenta cada mes: disparos más rápidos y frecuentes, huecos más anchos, plataformas móviles, pinchos y trampas de vapor/viento con aviso. Sin vidas limitadas ni límite de tiempo.
- 54 personas chismosas disparan **bolas de fuego** desde la boca, con 2–7 enemigos por mes. Dispara corazones para derrotarlas; en la segunda mitad resisten dos impactos.
- Encuentros con el personaje contrario en los meses 3, 7 y 11: un beso activa **30 segundos** de protección frente a enemigos y sus disparos, y permite derrotarlos por contacto. Un aura de corazones y una cuenta regresiva muestran el poder. Cada encuentro se activa una vez; la pausa y el túnel no consumen el tiempo. Los huecos y las trampas siguen siendo peligrosos.
- Tres escenarios originales en píxeles, cuatro meses por escenario: calle nocturna de Rivera (1–4), termales de piscinas curvas de piedra, vapor y cabaña iluminada (5–8), mirador con terraza, barandas, telescopio, valle y carpa (9–12). Las fotografías de referencia no se incluyen.
- Púas altas de color claro, señales amarillas, bases con franjas de peligro y bordes marcados en los huecos. Los surtidores de vapor y viento avisan durante al menos un segundo antes de activarse.
- Guardado local al llegar a las banderas y durante la partida. Las caídas conservan los corazones. Se aceptan las partidas guardadas de la versión 1.0.
- Un túnel junto al letrero **TE AMO**, cerca de la cuarta bandera. Dentro aparece él animado: 100 frases, reproducción secuencial, búsqueda y diez regalos que permiten saltar entre grupos de idiomas.
- Carta final preparada para insertar tu mensaje. Por ahora muestra un marcador de sorpresa pendiente.
- Controles de teclado y controles táctiles con varios dedos a la vez.
- APK Android con los mismos recursos incluidos, sin conexión, anuncios, cuentas ni permisos de cámara o ubicación.

Las frases del túnel son **diálogos escritos**; el juego no contiene voces grabadas en 100 idiomas. La música oficial es «Por el Resto de Mi Vida», de Andrés Cepeda, a partir del MP3 aportado para este proyecto. Los efectos son sintetizados. Las variantes lingüísticas están documentadas en [IDIOMAS.md](IDIOMAS.md).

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
| Disparar corazones | F o J (mantener para repetir) | Botón ♥ |
| Entrar al túnel / interactuar | E, S o ↓ | Botón E o Entrar |
| Pausa | Escape o botón de pausa | Botón de pausa |

La música viene activada y comienza con el primer clic, toque o tecla; después puedes silenciarla o ajustar el volumen. En la actualización 1.3 se activa una vez como música oficial y luego se conserva tu preferencia de sonido.

## Nuestra canción

**«Por el Resto de Mi Vida» — Andrés Cepeda** viene incluida en `web/assets/audio/por-el-resto-de-mi-vida.mp3`. Es el archivo aportado para el proyecto, conservado sin recortes ni cambio de calidad (3 min 53 s, MP3 estéreo). No usa Spotify ni servicios de streaming.

Comienza tras la primera interacción con la página o aplicación. El mismo reproductor se conserva durante el menú, selección de personaje, cinemática, los tres escenarios, el túnel, los menús de pausa y la carta final. Al terminar vuelve automáticamente al inicio; cambiar de pantalla no reinicia la canción.

El volumen y el botón de sonido siguen disponibles. Al dejar la aplicación o pestaña en segundo plano, la música se detiene y retoma la misma posición al volver. El APK incluye el audio y puede reproducirlo sin conexión. En la web, la primera carga del audio necesita conexión.

`web/config.js` contiene la ruta del audio y los datos de la canción. Si cambias ese archivo, ejecuta de nuevo `npm run android:sync` y compila el APK para incluirlo.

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
| `web/config.js` | Apodos, fechas, carta y canción opcional |
| `web/src/game.js` | Física, nivel y guardado de la partida |
| `web/src/render.js` | Personajes, combate, besos y animación en Canvas |
| `web/src/scenery.js` | Tres escenarios y plaza del festival |
| `web/src/app.js` | Menús, teclado, táctil y diálogo de 100 idiomas |
| `web/src/audio.js` | Canción oficial en bucle, volumen y efectos |
| `web/src/i18n.js` | Traducciones de la interfaz |
| `web/assets/love-phrases.json` | Las 100 expresiones |
| `android/` | Aplicación nativa que contiene la web |
| `tests/` | Física, guardado, túnel y recorrido completo |

## Validación

`npm test` comprueba los 100 idiomas únicos, saltos con ambos personajes, caídas, datos de guardado inválidos, apertura única de regalos, entrada/salida del túnel y un recorrido completo mediante movimiento y saltos. También verifica que las patrullas no entren en huecos o trampas, el tiempo de aviso de los surtidores, la secuencia de la intro, dificultad por mes, disparos, resistencia de los enemigos, bloqueo de bolas de fuego y duración de 30 segundos del poder. No usa teletransporte en el recorrido completo. Las pruebas de audio verifican el inicio tras una interacción, repetición, continuidad, silencio y pausa en segundo plano. El APK se debe probar también en el celular de destino; una compilación correcta no sustituye esa prueba.

Para una siguiente versión, actualiza `package.json` y `STORY.version` en `web/config.js`. El nombre de versión Android y su código se derivan de `package.json`.

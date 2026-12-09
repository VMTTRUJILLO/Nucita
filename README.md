# Nucita · Un año juntos ♡

**Versión 1.7.0 — primer aniversario: 9 de diciembre de 2026.**

Un juego de plataformas 2D original, hecho para dos personas: doce meses de camino por Rivera, unas termales y un mirador en las montañas, con una carta al final. Los gráficos y los efectos se generan en el propio juego; la canción oficial viene incluida. El diario incluye las trece fotografías aportadas, de diciembre de 2025 a diciembre de 2026; los personajes siguen dibujados en píxeles.

## Qué incluye

- Inicio, selección de personaje, instrucciones, pausa, volumen, idioma español/inglés y pantalla completa.
- **Ella:** “Mi princesita chiquita de ojitos cafés”, con rizos y vestido negro.
- **Él:** “Mi bebé chiquito”, con gorra, camiseta azul y pantalón claro.
- Cinemática de 58 segundos: encuentro en las fiestas de agosto de Rivera, baile, intento de giro, tropiezo, risas y beso. Después, la terraza del 9 de diciembre de 2025 recrea la foto de referencia: techo blanco, sillas turquesa, montaña, bebidas, pinturas, muñeco y girasoles con «¿Puedo ser tu novio?». Se puede pausar, avanzar por escenas o saltar.
- Un nivel continuo de 20 480 unidades, 12 banderas y 120 corazones. La dificultad aumenta cada mes: disparos más rápidos y frecuentes, huecos más anchos, plataformas móviles, pinchos y trampas de vapor/viento con aviso. Sin vidas limitadas ni límite de tiempo.
- 54 personas chismosas disparan **bolas de fuego** desde la boca, con 2–7 enemigos por mes. Hay caminantes, saltarines y guardianes. Dispara corazones o salta encima para rebotar; en la segunda mitad resisten dos impactos. El guardián final vigila desde la escalera.
- Encuentros con el personaje contrario en los meses 3, 7 y 11: un beso activa **30 segundos** de protección frente a enemigos y sus disparos, y permite derrotarlos por contacto. Un aura de corazones y una cuenta regresiva muestran el poder. Cada encuentro se activa una vez; la pausa y el túnel no consumen el tiempo. Los huecos y las trampas siguen siendo peligrosos.
- Tres escenarios originales en píxeles, cuatro meses por escenario: calle nocturna de Rivera (1–4), termales de piscinas curvas de piedra, vapor y cabaña iluminada (5–8), mirador con terraza, barandas, telescopio, valle y carpa (9–12). Estos escenarios se dibujan en Canvas.
- Púas altas de color claro, señales amarillas, bases con franjas de peligro y bordes marcados en los huecos. Los surtidores de vapor y viento avisan durante al menos un segundo antes de activarse.
- Ladrillos que se rompen desde abajo, bloques sorpresa, cuatro resortes, tres pares de puertas de atajo opcionales y una escalera que termina en la bandera del castillo rosa. La llegada baja la bandera y reúne a los dos personajes antes de abrir la carta. Los atajos cruzan el hueco del mismo mes y no saltan recuerdos.
- Doce recuerdos al alcanzar las banderas: la partida se pausa para mostrar una foto y su comentario. El diario conserva trece recuerdos (diciembre de 2025 a diciembre de 2026) y una página independiente para la carta. Al llegar a la meta se abre el recuerdo del aniversario. Se consulta desde inicio, pausa, cada foto y el final. Las trece fotos están incluidas, también octubre, noviembre y el aniversario de diciembre de 2026. Incluye los mensajes de Nucita, enero, febrero y abril a septiembre, además del mensaje anterior del aniversario. Marzo, octubre, noviembre y la carta siguen sin texto; las páginas no muestran avisos de prueba.
- Guardado local al llegar a las banderas y durante la partida. Las caídas conservan los corazones. Se aceptan las partidas guardadas de las versiones 1.0–1.6; los meses ya cruzados aparecen en el diario sin repetir los avisos.
- Un túnel junto al letrero **TE AMO**, cerca de la cuarta bandera. Dentro aparece él animado: 100 frases, reproducción secuencial, búsqueda y diez regalos que permiten saltar entre grupos de idiomas.
- «Carta de nuestro primer año juntos», con firma «De tu chiquito». El cuerpo permanece vacío hasta recibir la carta, sin textos de demostración.
- Controles táctiles ampliados, con botones separados para mover, saltar, disparar y entrar. La zona de juego deja espacio para los pulgares. Se puede deslizar entre direcciones y usar varios dedos a la vez. El salto acepta pulsaciones ligeramente antes de aterrizar o justo después de abandonar un borde; soltarlo antes produce un salto más corto.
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

**«Por el Resto de Mi Vida» — Andrés Cepeda** viene incluida en `web/assets/audio/por-el-resto-de-mi-vida.mp3`. Parte del archivo aportado para el proyecto. En la versión 1.4 se retiraron los primeros **7,08 s** de silencio/ruido de la introducción del video, antes de la entrada musical. Tiene una entrada suave de 25 ms para evitar chasquidos y conserva MP3 estéreo de 256 kb/s (duración actual: unos 3 min 46 s). No usa Spotify ni servicios de streaming.

Comienza tras la primera interacción con la página o aplicación. El mismo reproductor se conserva durante el menú, selección de personaje, cinemática, los tres escenarios, el túnel, los menús de pausa y la carta final. Al terminar vuelve automáticamente al inicio; cambiar de pantalla no reinicia la canción.

El volumen y el botón de sonido siguen disponibles. Al dejar la aplicación o pestaña en segundo plano, la música se detiene y retoma la misma posición al volver. El APK incluye el audio y puede reproducirlo sin conexión. En la web, la primera carga del audio necesita conexión.

`web/config.js` contiene la ruta del audio y los datos de la canción. Si cambias ese archivo, ejecuta de nuevo `npm run android:sync` y compila el APK para incluirlo.

## Fotos, comentarios y aniversario

En **[web/config.js](web/config.js)**, `STORY.memories` tiene trece entradas ordenadas de **diciembre de 2025 a diciembre de 2026**. Las doce primeras se abren en las banderas. La entrada 13 (índice 12) es la foto del aniversario, se abre al terminar el juego y contiene el comentario entregado para esa fecha. La carta va en otra página y usa `STORY.finalMessage`; su firma es `STORY.letterSignature` («De tu chiquito»).

Las trece fotos ya están asignadas. Consulta el [orden completo de fotografías](web/assets/memories/LEEME.md). Octubre muestra la foto con maquillaje, noviembre la graduación y diciembre de 2026 la primera foto juntos, acompañada por el mensaje del aniversario. La página inicial se llama «Nucita». Enero es el mes 1 y diciembre el mes 12; los meses se muestran sin año, mientras el comienzo conserva la fecha del 9 de diciembre de 2025. Se mantienen los índices de guardado y el orden de las trece fotos. Están cargados los mensajes del comienzo, enero, febrero y abril a septiembre; abril dice «4 meses». Marzo, octubre y noviembre siguen vacíos. Diciembre conserva el mensaje entregado anteriormente hasta recibir una nueva versión. Los álbumes completados en versiones anteriores desbloquean la nueva página automáticamente.

Guarda las fotos en `web/assets/memories/` y completa su entrada:

```js
{ photo: './assets/memories/01-diciembre-2025.jpg',
  caption: { es: `Aquí va el comentario de esta foto.`, en: `` },
  alt: { es: `Descripción de la fotografía.`, en: `` } },
```

Las rutas pueden ser JPG, PNG o WebP. Una foto vacía muestra un espacio reservado; un comentario vacío queda sin texto visible, sin avisos de contenido provisional. No hace falta reiniciar el progreso al añadirlos: se cargan desde la configuración de la nueva versión. La traducción inglesa es opcional y usa el español si está vacía. La foto se muestra completa, sin recortar. Los textos se insertan como texto, sin interpretar HTML. El diario guarda localmente qué meses has descubierto, incluso al repetir la aventura; se conserva al actualizar con la misma firma de Android.

Después de añadir fotos, comentarios o la carta, reconstruye la web y el APK. El APK incluye las fotos para verlas sin conexión.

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
| `web/config.js` | Apodos, fechas, trece fotos/comentarios, carta, firma y canción oficial |
| `web/src/game.js` | Física, nivel y guardado de la partida |
| `web/src/render.js` | Personajes, combate, besos y animación en Canvas |
| `web/src/scenery.js` | Tres escenarios, plaza del festival y terraza de la propuesta |
| `web/src/app.js` | Menús, teclado, táctil y diálogo de 100 idiomas |
| `web/src/memories.js` | Fechas y contenido del diario |
| `web/src/controls.js` | Entradas simultáneas de teclado y táctil |
| `web/src/audio.js` | Canción oficial en bucle, volumen y efectos |
| `web/src/i18n.js` | Traducciones de la interfaz |
| `web/assets/love-phrases.json` | Las 100 expresiones |
| `android/` | Aplicación nativa que contiene la web |
| `tests/` | Física, guardado, túnel y recorrido completo |

## Validación

`npm test` comprueba los 100 idiomas únicos, saltos con ambos personajes, caídas, datos de guardado inválidos, apertura única de regalos, entrada/salida del túnel y un recorrido completo mediante movimiento y saltos. También verifica que las patrullas no entren en huecos o trampas, el tiempo de aviso de los surtidores, la secuencia de la intro, dificultad por mes, disparos, resistencia de los enemigos, bloqueo de bolas de fuego y duración de 30 segundos del poder. No usa teletransporte en el recorrido completo. Las pruebas de audio verifican el inicio tras una interacción, repetición, continuidad, silencio y pausa en segundo plano. El APK se debe probar también en el celular de destino; una compilación correcta no sustituye esa prueba.

La versión 1.4 añade pruebas de las doce fotos, migración del guardado, saltos sobre enemigos, puertas de ida y vuelta, ladrillos, resortes, salto anticipado y controles con varios dedos. Se revisaron fotogramas de Canvas, la decodificación del MP3 y los recursos del APK. La vista previa interactiva del navegador quedó bloqueada por el entorno; la respuesta táctil debe verificarse también en el celular de destino.

La versión 1.5 verifica la separación entre el recuerdo del aniversario y la carta, su desbloqueo al terminar, las fechas de ambos diciembres y la conservación de los comentarios pendientes. Las fotos originales se copian completas en la web y el APK.

La versión 1.6 completa las fotos de octubre, noviembre y diciembre de 2026. Conserva sin cambios el mensaje del aniversario, los comentarios pendientes y la firma «De tu chiquito».

La versión 1.7 incorpora los mensajes personales, corrige la numeración del diario y renombra la carta. El QR de descarga queda pendiente hasta que se apruebe el producto final.

### Firma de las descargas Android

La firma local de las versiones 1.0–1.6 se perdió al limpiarse el entorno temporal. Los APK entregados desde 1.7 se firman con un nuevo archivo privado respaldado como `Nucita-firma-Android.keystore` (alias `androiddebugkey`; contraseña del almacén y de la clave: `android`). No se debe añadir ese archivo a GitHub ni a un artefacto público. La contraseña estándar no sustituye la protección del archivo privado. La primera instalación sobre las versiones anteriores requiere desinstalarlas y pierde su progreso local; las siguientes entregas deben reutilizar esta nueva clave.

GitHub Actions sigue generando un APK de compilación con su firma de depuración propia. Para la descarga entregada al usuario, vuelve a firmarlo con el respaldo privado mediante `apksigner.jar`; el flujo adjunta esa herramienta oficial en un artefacto aparte. Comprueba la firma y que `assets/game/` coincida con la web antes de entregar el APK.

Para una siguiente versión, actualiza `package.json` y `STORY.version` en `web/config.js`. El nombre de versión Android y su código se derivan de `package.json`.

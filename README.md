# Nucita · Nuestro primer año

**Versión final 2.0.0 · 9 de diciembre de 2026.** Un juego de plataformas romántico para PC, navegador móvil y Android, con un nivel largo que recorre nuestra historia.

## Descargar e instalar

- [APK oficial firmado](https://github.com/VMTTRUJILLO/Nucita/releases/download/v2.0.0/Nucita-2.0.0.apk)
- [Página de descarga](https://github.com/VMTTRUJILLO/Nucita/releases/tag/v2.0.0)
- [Código QR](delivery/Nucita-QR.png)
- [Versión web](https://nucita-un-ano-juntos.wigglypixie39.chatgpt.site)

El QR abre la descarga del APK. Android solicita abrir el archivo y confirmar su instalación; no instala aplicaciones silenciosamente. Compatible con Android 8 o posterior y Android System WebView actualizado. El juego instalado funciona sin conexión, incluidas las fotos y la música.

La firma oficial se conserva desde 1.7.0: esta entrega permite actualizar esa versión sin borrar sus datos. Los APK 1.0–1.6 utilizaban una firma distinta; Android requiere desinstalarlos antes, lo que borra su progreso. Usa la descarga oficial, ya que las compilaciones de desarrollo tienen otra firma.

## Ejecutar en Visual Studio Code

En tu copia existente del repositorio:

```bash
git pull origin main
npm ci
npm run dev
```

Abre la dirección que imprime la terminal. Requiere Node 20 o posterior. Para la web distribuible ejecuta `npm run build`; el resultado queda en `dist/`.

## Nuestra aventura

- Dos personajes: «Mi princesita chiquita de ojitos cafés» y «Mi bebé chiquito».
- Cinemática del festival de Rivera: baile, vuelta, tropiezo, risa, beso y propuesta del 9 de diciembre de 2025.
- Doce banderas, tres paisajes, dificultad progresiva, chismosos que disparan fuego, corazones, ladrillos, resortes, puertas y atajos.
- Un beso con la pareja da treinta segundos de protección.
- Un túnel para descubrir «te amo» en cien idiomas.
- La canción oficial, «Por el Resto de Mi Vida», empieza con el primer toque y se repite al terminar.
- Diario con los comentarios completos y la carta del primer año en un pergamino romántico.

### Controles

| Acción | PC | Móvil |
| --- | --- | --- |
| Mover | A / D o flechas | Botones izquierda y derecha |
| Saltar | Espacio, W o ↑ | Saltar |
| Disparar | F o J | Corazón |
| Entrar en puerta o túnel | E o ↓ | Entrar |
| Pausa | Escape | Botón de pausa |

### Diario y foto del aniversario

La primera página se llama **Nucita** y conserva la foto del 9 de diciembre de 2025. Enero es el mes 1, marzo el 3, abril el 4 y diciembre el 12. Las doce banderas desbloquean las fotos iniciales hasta noviembre. Al terminar se abren diciembre y la carta «Carta de nuestro primer año juntos», firmada **De tu chiquito**.

La foto anterior del aniversario de 2026 fue retirada. Esa página empieza vacía y no suma una foto guardada hasta añadir una. Allí se puede **Tomar foto** o **Elegir de la galería** y, después, cambiarla. Se conserva la composición completa y se adapta a un máximo de 1600 píxeles por lado largo. Límite de entrada: 20 MB. JPG, PNG y WebP tienen soporte amplio; otros formatos dependen del navegador.

La imagen se guarda en IndexedDB **solo en ese dispositivo y esa aplicación o navegador**. Reabrir el juego conserva la foto. La web y el APK no sincronizan sus álbumes entre sí. Desinstalar la app o borrar sus datos elimina también la foto personal. Una selección cancelada o un fallo al guardar conserva la foto anterior. El APK usa el selector del sistema y la app de cámara, sin permisos generales sobre la galería ni acceso a Internet.

## Código y pruebas

| Archivo | Función |
| --- | --- |
| `web/config.js` | Fechas, apodos, comentarios completos, carta, firma y música |
| `web/src/app.js` | Pantallas, diario e integración de la foto personal |
| `web/src/anniversary-photo.js` | Validación, adaptación y almacenamiento local de la imagen |
| `web/src/letter.js` | Saludo, párrafos y cierre de la carta, siempre como texto seguro |
| `web/src/game.js` | Física, combate, progreso y nivel |
| `web/src/render.js`, `web/src/scenery.js` | Personajes, cinemática y escenarios |
| `web/src/controls.js`, `web/src/audio.js` | Entradas simultáneas y música |
| `android/` | WebView sin conexión y captura/selección nativa de fotos |

```bash
npm test
npm run build
```

Las pruebas cubren recorrido completo mediante movimiento y saltos, colisiones, atajos, banderas, guardado, audio, poder del beso, controles simultáneos y numeración del diario. También comprueban que la foto personal persiste al reabrir, que se puede reemplazar y que un error no borra la anterior. La compilación Android y la verificación criptográfica del APK complementan estas pruebas. La cámara física y la interacción táctil deben comprobarse también en el dispositivo de destino.

## Compilar Android

Con Android Studio o JDK 17, SDK 35 y Gradle Wrapper:

```bash
npm run android:sync
cd android
```

Windows: `gradlew.bat assembleDebug`. Linux/macOS: `./gradlew assembleDebug`.
Salida local: `android/app/build/outputs/apk/debug/app-debug.apk`.
El script `scripts/build-apk-local.sh` ejecuta esos pasos en Linux/macOS.

GitHub Actions ejecuta las pruebas y genera una compilación release sin firmar. La entrega oficial se firma después con el respaldo privado **Nucita-firma-Android.keystore**, alias `androiddebugkey`; contraseñas del almacén y la clave: `android`. La clave privada no debe ir a GitHub, a un artefacto público ni al APK. Su protección depende de mantener privado el archivo. La huella SHA-256 del certificado oficial desde 1.7.0 es:

`17647c4b5976c9f21c4a7d04867067fa6543d1ee10e8b44b7a12ef395b74994a`

Antes de distribuir: firmar con `apksigner`, verificar la firma y comparar todos los recursos `assets/game/` con `dist/`. El flujo `release.yml` publica el APK ya firmado, el QR y el archivo SHA256SUMS en GitHub Releases. La publicación final se mantiene disponible sin depender de la caducidad de los artefactos de Actions.

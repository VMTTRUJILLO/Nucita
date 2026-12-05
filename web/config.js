// Tu carta se cambia aquí. Luego: npm run build (web) / npm run android:sync (APK).
// Usa saltos de línea dentro de las comillas invertidas para separar párrafos.
export const STORY = {
  version: '1.4.0',
  music: {
    title: 'Por el Resto de Mi Vida',
    artist: 'Andrés Cepeda',
    file: './assets/audio/por-el-resto-de-mi-vida.mp3',
    revision: 'por-el-resto-de-mi-vida-v1',
  },
  herName: 'Mi princesita chiquita de ojitos cafés',
  hisName: 'Mi bebé chiquito',
  startDate: '2025-12-09',
  anniversaryDate: '2026-12-09',
  // Una entrada por bandera, de diciembre de 2025 a noviembre de 2026.
  // photo: './assets/memories/01-diciembre.jpg', caption.es: `Tu comentario`.
  // Vacío = espacio reservado. No se inventan fotos ni mensajes personales.
  memories: [
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 01 · diciembre
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 02 · enero
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 03 · febrero
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 04 · marzo
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 05 · abril
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 06 · mayo
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 07 · junio
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 08 · julio
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 09 · agosto
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 10 · septiembre
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 11 · octubre
    { photo: '', caption: { es: '', en: '' }, alt: { es: '', en: '' } }, // 12 · noviembre
  ],
  finalMessage: {
    es: ``, // Pega aquí tu mensaje especial en español.
    en: ``, // Traducción opcional. Si queda vacía se muestra la carta en español.
  },
};

// The diary is content-driven: real photos and captions can arrive independently.
export const FLAG_MEMORY_COUNT = 12;
export const ANNIVERSARY_PAGE = FLAG_MEMORY_COUNT;
export const LETTER_PAGE = ANNIVERSARY_PAGE + 1;
export const DIARY_PAGE_COUNT = LETTER_PAGE + 1;

export function memoryDate(index, language='es') {
  const date = new Date(Date.UTC(2025, 11 + index, 9, 12));
  const day = index===0 ? 'numeric' : undefined;
  const year = index===0 ? 'numeric' : undefined;
  return new Intl.DateTimeFormat(language==='en'?'en':'es-CO', {day,month:'long',year,timeZone:'UTC'}).format(date);
}

// The opening memory is outside the anniversary's twelve completed months.
// Keep saved indexes stable: January is index 1, December is index 12.
export function memoryLabel(index, language='es') {
  if (index===0) return 'Nucita';
  if (!Number.isInteger(index) || index<1 || index>ANNIVERSARY_PAGE) return '';
  return `${language==='en'?'Month':'Mes'} ${String(index).padStart(2,'0')}`;
}

export function letterContent(story, language='es') {
  return (story.finalMessage?.[language] || story.finalMessage?.es || '').trim();
}

export function validMemories(values) {
  return [...new Set((Array.isArray(values)?values:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<FLAG_MEMORY_COUNT))].sort((a,b)=>a-b);
}

// The finish line unlocks the anniversary photo and letter together. Existing
// completed albums also gain these pages without requiring another playthrough.
export function isDiaryPageUnlocked(album, index) {
  if (!Number.isInteger(index) || index<0 || index>=DIARY_PAGE_COUNT) return false;
  return album.complete===true || (index<FLAG_MEMORY_COUNT && album.unlocked.has(index));
}

export function letterSignature(story, language='es') {
  return (story.letterSignature?.[language] || story.letterSignature?.es || '').trim();
}

export function memoryContent(story, index, language='es') {
  const entry=story.memories?.[index]||{};
  return {
    index, date:memoryDate(index,language),
    photo:typeof entry.photo==='string'?entry.photo.trim():'',
    caption:(entry.caption?.[language]||entry.caption?.es||'').trim(),
    alt:(entry.alt?.[language]||entry.alt?.es||'').trim(),
  };
}

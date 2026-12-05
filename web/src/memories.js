// The diary is content-driven: real photos and captions can arrive independently.
export function memoryDate(index, language='es') {
  const date = new Date(Date.UTC(2025, 11 + index, 9, 12));
  return new Intl.DateTimeFormat(language==='en'?'en':'es-CO', {month:'long',year:'numeric',timeZone:'UTC'}).format(date);
}

export function validMemories(values) {
  return [...new Set((Array.isArray(values)?values:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<12))].sort((a,b)=>a-b);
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

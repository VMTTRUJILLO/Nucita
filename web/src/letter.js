export function letterParagraphs(message) {
  return String(message || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean);
}

export function renderRomanticLetter(container, message, date) {
  container.replaceChildren();
  container.classList.add('romantic-letter-body');
  if (!message.trim()) return;
  const heading = document.createElement('p');
  heading.className = 'letter-date';
  heading.textContent = date;
  container.append(heading);
  const paragraphs = letterParagraphs(message);
  paragraphs.forEach((text, i) => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    paragraph.className = i === 0 ? 'letter-salutation' : i === 1 ? 'letter-opening' : i === paragraphs.length - 1 ? 'letter-closing' : 'letter-paragraph';
    container.append(paragraph);
  });
}

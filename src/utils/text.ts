export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function stripHtml(html: string): string {
  if (!html) return '';

  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, '\'')
    .replace(/\s+/g, ' ')
    .trim();
}

const CAMEL_OR_PASCAL =
  /^[A-ZÀ-Ú][A-Za-zÀ-ú0-9]*(?:[A-ZÀ-Ú][A-Za-zÀ-ú0-9]*)+$/;

function isDescriptionTitle(plain: string): boolean {
  const text = plain.replace(/\s+/g, ' ').trim();
  if (!text || text.length > 96) return false;
  if (/https?:\/\//i.test(text) || /www\./i.test(text)) return false;
  if (/@[\w.-]+\./.test(text)) return false;

  const words = text.split(' ');
  const letters = text.replace(/[^A-Za-zÀ-ú]/g, '');

  if (letters.length >= 3) {
    const upperRatio =
      letters.replace(/[^A-ZÀ-Ú]/g, '').length / letters.length;
    if (upperRatio >= 0.72) return true;
  }

  if (/^[A-ZÀ-Ú0-9][A-ZÀ-Ú0-9\s-]{2,40}:/.test(text) && text.length <= 88) {
    const beforeColon = text.split(':')[0] || '';
    const beforeLetters = beforeColon.replace(/[^A-Za-zÀ-ú]/g, '');
    if (
      beforeLetters.length >= 3 &&
      beforeLetters === beforeLetters.toLocaleUpperCase('pt-BR')
    ) {
      return true;
    }
  }

  if (words.length === 1 && CAMEL_OR_PASCAL.test(words[0])) {
    return true;
  }

  if (
    words.length <= 4 &&
    text.length <= 42 &&
    /^[A-ZÀ-Ú0-9]/.test(text) &&
    !/[.]$/.test(text)
  ) {
    const looksLikeSentence =
      words.length > 2 &&
      /\b(sobre|para|com|uma|que|não|está|são|pela|pelo|mais|muito|qualquer|assunto)\b/i.test(
        text
      );
    if (!looksLikeSentence) return true;
  }

  return false;
}

function extractLeadingTitle(inner: string): { title: string; rest: string } | null {
  const breakParts = inner
    .split(/<br\s*\/?>/i)
    .map((part) => part.trim())
    .filter(Boolean);

  if (breakParts.length >= 2) {
    const firstPlain = breakParts[0]
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (isDescriptionTitle(firstPlain)) {
      return {
        title: breakParts[0],
        rest: breakParts.slice(1).join('<br/>'),
      };
    }
  }

  return null;
}

function promoteDescriptionTitles(html: string): string {
  return html.replace(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi, (_, inner: string) => {
    const leading = extractLeadingTitle(inner);
    if (leading) {
      return `<p class="episode-desc-title">${leading.title}</p><p>${leading.rest}</p>`;
    }

    const plain = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (isDescriptionTitle(plain)) {
      return `<p class="episode-desc-title">${inner}</p>`;
    }

    return `<p>${inner}</p>`;
  });
}

export function formatEpisodeDescription(html: string): string {
  let content = html.trim();
  if (!content) return '';

  content = content
    .replace(/\u00a0/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\r\n/g, '\n');

  content = content.replace(/(?:<br\s*\/?>\s*)+/gi, (match) => {
    const count = (match.match(/br/gi) || []).length;
    return count >= 2 ? '</p><p>' : '<br/>';
  });

  content = content.replace(/\n{2,}/g, '</p><p>');
  content = content.replace(/\n/g, '<br/>');

  const paragraphCount = (content.match(/<p[\s>]/gi) || []).length;

  if (paragraphCount === 0) {
    content = `<p>${content}</p>`;
  }

  content = content.replace(/^<p[^>]*>/i, '').replace(/<\/p>$/i, '');

  content = content
    .replace(/(<\/a>)\s+(?=\S)/gi, '$1</p><p>')
    .replace(
      /([.!?…])\s+(?=(?:https?:\/\/|[A-ZÀ-ÚÁÉÍÓÚÂÊÔÃÕÇ]{3,}(?:\s+[A-ZÀ-ÚÁÉÍÓÚÂÊÔÃÕÇ0-9:!-]{2,}){1,}))/g,
      '$1</p><p>'
    )
    .replace(/(https?:\/\/[^\s<]+)\s+(?=[A-ZÀ-Ú]{3,}\b)/g, '$1</p><p>');

  content = `<p>${content}</p>`;

  content = content
    .replace(/(<p>\s*){2,}/gi, '<p>')
    .replace(/(<\/p>\s*){2,}/gi, '</p>')
    .replace(/<p>\s*<\/p>/gi, '')
    .replace(/<p>(?:\s*<br\s*\/?>)+/gi, '<p>')
    .replace(/(?:<br\s*\/?>\s*)+<\/p>/gi, '</p>')
    .replace(/(<\/p>)\s*(<p>)/gi, '$1$2');

  return promoteDescriptionTitles(content);
}

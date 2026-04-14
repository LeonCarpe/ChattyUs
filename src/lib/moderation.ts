// Basic content moderation – bad words filter
// Add more words as needed

const BAD_WORDS_ES = [
  'puta', 'puto', 'mierda', 'cono', 'hostia', 'joder', 'cabron',
  'imbecil', 'idiota', 'gilipollas', 'maricon',
  'zorra', 'bastardo', 'subnormal', 'retrasado', 'perra',
]

const BAD_WORDS_EN = [
  'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'bastard', 'whore',
  'nigger', 'faggot', 'retard',
]

const ALL_BAD_WORDS = [...BAD_WORDS_ES, ...BAD_WORDS_EN]

/** Normalize text to catch common bypass attempts (accents, leet, repeated chars) */
function normalize(text: string): string {
  return text
    .toLowerCase()
    // Strip accents/diacritics (covers é→e, ñ→n, ü→u, etc.)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    // Common leet substitutions
    .replace(/@/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    // Collapse repeated characters (fuuuck → fuck, shhit → shit)
    .replace(/(.)\1{2,}/g, '$1$1')
}

function containsBadWords(text: string): boolean {
  const normalized = normalize(text)
  return ALL_BAD_WORDS.some((word) => {
    const re = new RegExp(`\\b${normalize(word)}\\b`, 'i')
    return re.test(normalized)
  })
}

export function moderateText(fields: Record<string, string>): string | null {
  for (const [, value] of Object.entries(fields)) {
    if (containsBadWords(value)) {
      return 'El contenido contiene palabras no permitidas. Por favor revisa el texto.'
    }
  }
  return null
}

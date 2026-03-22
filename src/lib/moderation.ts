// Basic content moderation – bad words filter
// Add more words as needed

const BAD_WORDS_ES = [
  'puta', 'puto', 'mierda', 'coño', 'hostia', 'joder', 'cabrón', 'cabron',
  'imbécil', 'imbecil', 'idiota', 'gilipollas', 'maricón', 'maricon',
  'zorra', 'bastardo', 'subnormal', 'retrasado', 'perra',
]

const BAD_WORDS_EN = [
  'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'bastard', 'whore',
  'nigger', 'faggot', 'retard',
]

const ALL_BAD_WORDS = [...BAD_WORDS_ES, ...BAD_WORDS_EN]

function containsBadWords(text: string): boolean {
  const lower = text.toLowerCase()
  return ALL_BAD_WORDS.some((word) => {
    const re = new RegExp(`\\b${word}\\b`, 'i')
    return re.test(lower)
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

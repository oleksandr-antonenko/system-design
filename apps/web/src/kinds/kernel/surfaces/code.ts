import { Array, pipe } from 'effect'

// Код стенда по строкам: текст, пропуски `{{slot}}` и простая подсветка.
// Полного разбора C здесь нет: комментарий, строка, директива, ключевое слово.

export type Piece = Readonly<
  { _tag: 'Text'; text: string; look: Look } | { _tag: 'Hole'; slot: string }
>

export type Look = 'plain' | 'comment' | 'string' | 'keyword'

const HOLE = /\{\{([A-Za-z0-9_-]+)\}\}/g

const WORDS =
  'static|int|void|struct|const|return|if|else|u32|u64|unsigned|long|#include|#define|depends on|config|tristate'

const TOKEN = new RegExp(
  `(\\/\\*.*?\\*\\/|\\/\\/.*$|^\\s*#(?!include|define)\\s.*$)|("[^"]*")|((?<![\\w])(?:${WORDS})(?![\\w]))`,
  'g',
)

const colored = (text: string): ReadonlyArray<Piece> => {
  const found = Array.reduce(
    [...text.matchAll(TOKEN)],
    { pieces: Array.empty<Piece>(), position: 0 },
    (state, match) => {
      const start = match.index
      const look: Look =
        match[1] !== undefined
          ? 'comment'
          : match[2] !== undefined
            ? 'string'
            : 'keyword'
      return {
        pieces: [
          ...state.pieces,
          ...plain(text.slice(state.position, start)),
          { _tag: 'Text' as const, text: match[0], look },
        ],
        position: start + match[0].length,
      }
    },
  )
  return [...found.pieces, ...plain(text.slice(found.position))]
}

const plain = (text: string): ReadonlyArray<Piece> =>
  text === '' ? [] : [{ _tag: 'Text', text, look: 'plain' }]

const lineOf = (line: string): ReadonlyArray<Piece> => {
  const found = Array.reduce(
    [...line.matchAll(HOLE)],
    { pieces: Array.empty<Piece>(), position: 0 },
    (state, match) => ({
      pieces: [
        ...state.pieces,
        ...colored(line.slice(state.position, match.index)),
        { _tag: 'Hole' as const, slot: match[1] ?? '' },
      ],
      position: match.index + match[0].length,
    }),
  )
  return [...found.pieces, ...colored(line.slice(found.position))]
}

export const linesOf = (code: string): ReadonlyArray<ReadonlyArray<Piece>> =>
  pipe(code.split('\n'), Array.map(lineOf))

/** Пропуски кода по порядку. */
export const holesOf = (code: string): ReadonlyArray<string> =>
  Array.map([...code.matchAll(HOLE)], match => match[1] ?? '')

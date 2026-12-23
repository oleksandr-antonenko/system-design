import { Array, Order, pipe } from 'effect'

import { type Block, type KernelDoc, type Layer, layers } from './doc'

// Раскладка карты: слои идут сверху вниз, блоки слоя — рядами поровну.
// Координаты — проценты сцены, поэтому карточки и линии тянутся вместе.

export type Placed = Readonly<{ block: Block; x: number; y: number; w: number }>

export type Band = Readonly<{ layer: Layer; top: number; height: number }>

export type MapLayout = Readonly<{
  bands: ReadonlyArray<Band>
  placed: ReadonlyArray<Placed>
  rows: number
}>

const PER_ROW = 4

type Row = Readonly<{ layer: Layer; blocks: ReadonlyArray<Block> }>

/** Ряд из пяти блоков лучше поделить 3 + 2, чем 4 + 1. */
const rowSize = (count: number): number =>
  count <= PER_ROW ? PER_ROW : Math.ceil(count / Math.ceil(count / PER_ROW))

const rowsOf = (doc: KernelDoc): ReadonlyArray<Row> =>
  Array.flatMap(layers, layer => {
    const blocks = Array.filter(doc.blocks, block => block.layer === layer)
    return Array.isReadonlyArrayNonEmpty(blocks)
      ? Array.map(
          Array.chunksOf(blocks, rowSize(blocks.length)),
          (chunk): Row => ({ layer, blocks: chunk }),
        )
      : []
  })

export const layoutOf = (doc: KernelDoc): MapLayout => {
  const rows = rowsOf(doc)
  const height = 100 / Math.max(1, rows.length)
  const placed = Array.flatMap(rows, (row, rowIndex) =>
    Array.map(row.blocks, (block, index): Placed => ({
      block,
      x: ((index + 0.5) / row.blocks.length) * 100,
      y: (rowIndex + 0.5) * height,
      w: Math.min(30, 88 / row.blocks.length),
    })),
  )
  const bands = pipe(
    layers,
    Array.filter(layer => Array.some(rows, row => row.layer === layer)),
    Array.map((layer): Band => {
      const indexes = Array.flatMap(rows, (row, index) =>
        row.layer === layer ? [index] : [],
      )
      return {
        layer,
        top:
          Array.reduce(indexes, rows.length, Order.min(Order.Number)) * height,
        height: indexes.length * height,
      }
    }),
  )
  return { bands, placed, rows: rows.length }
}

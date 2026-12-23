import { Array, Option } from 'effect'
import type { Update } from 'foldkit'

import { type SurfaceContext, SurfaceOutMessage } from '../../contract'
import type { KernelTypes } from '../../types'
import { type KernelOp, sameOp } from '../doc'

// Общее у экранов практики: ход уходит в журнал, только пока задача открыта,
// а третья подсказка обводит первый недостающий ход решения.

export type Context = SurfaceContext<KernelTypes>

export const classes = (...names: ReadonlyArray<string | false>): string =>
  Array.filter(names, (name): name is string => name !== false).join(' ')

export const produceOps = <Model, Message>(
  context: Context,
  model: Model,
  ops: ReadonlyArray<KernelOp>,
): Update.ReturnWithOutMessage<Model, Message, SurfaceOutMessage<KernelOp>> =>
  context.mode === 'Edit'
    ? { model, outMessage: SurfaceOutMessage.ProducedOps(ops) }
    : { model }

export const isGhost = (context: Context, op: KernelOp): boolean =>
  Option.exists(context.maybeGhost, solution =>
    Array.some(solution, step => sameOp(step, op)),
  )

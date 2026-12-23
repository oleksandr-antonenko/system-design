import { Array, Option, Schema } from 'effect'
import type { Update } from 'foldkit'
import { modifyFields } from 'foldkit/struct'

import { type BoardInput, BoardOutMessage } from '../contract'
import type { KernelTypes } from '../types'
import { KernelOp } from './doc'
import { Message } from './message'

export { Message } from './message'

// Подмодуль доски «ядро». Доска не хранит ничего, кроме номера показа
// сигнала: он растёт, когда анимацию просят повторить.

// MODEL

export const Model = Schema.Struct({ signalRun: Schema.Number })
export type Model = typeof Model.Type

export const initialModel: Model = { signalRun: 0 }

type UpdateReturn = Update.ReturnWithOutMessage<
  Model,
  Message,
  BoardOutMessage<KernelOp>
>

// UPDATE

export const update =
  (input: BoardInput<KernelTypes>) =>
  (model: Model, message: Message): UpdateReturn =>
    Message.match<UpdateReturn>(message, {
      ClickedBlock: ({ id }) =>
        input.mode === 'Pick'
          ? Array.contains(input.pickable, id)
            ? { model, outMessage: BoardOutMessage.PickedTarget<KernelOp>(id) }
            : { model }
          : input.mode === 'Edit' && Option.isSome(input.doc.maybeRoute)
            ? {
                model,
                outMessage: BoardOutMessage.ProposedOps<KernelOp>([
                  KernelOp.Visit({ id }),
                ]),
              }
            : { model },
      ClickedReplaySignal: () => ({ model: replay(model) }),
    })

export const pressDelete =
  (_input: BoardInput<KernelTypes>) =>
  (model: Model): UpdateReturn => ({ model })

export const replay = (model: Model): Model =>
  modifyFields(model, { signalRun: run => run + 1 })

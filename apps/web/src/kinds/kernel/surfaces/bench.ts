import { Array, Option, Record, Schema, pipe } from 'effect'
import { Update } from 'foldkit'
import type { Html, HtmlBuilder } from 'foldkit/html'
import { defineMessageUnion } from 'foldkit/message'
import { modifyFields } from 'foldkit/struct'

import type { UiStrings } from '../../../i18n/ui'
import type { SurfaceDefinition, SurfaceOutMessage } from '../../contract'
import { SurfaceMessage, SurfaceState } from '../../state'
import type { KernelTypes } from '../../types'
import {
  type Bench,
  type CodeFile,
  KernelOp,
  type Slot,
  emptySlots,
  lastRun,
} from '../doc'
import { type Piece, linesOf } from './code'
import { type Context, classes, isGhost, produceOps } from './parts'

// Стенд `bench:<id>`: код с пропусками, варианты для открытого пропуска и
// вывод запуска. Первый пустой пропуск открыт сам, после выбора открывается
// следующий: ученик всё время видит ровно один вопрос.

// MODEL

export const Model = Schema.Struct({ maybeSlot: Schema.Option(Schema.String) })
export type Model = typeof Model.Type

export const initialModel: Model = { maybeSlot: Option.none() }

// MESSAGE

export const Message = defineMessageUnion({
  ClickedSlot: { slot: Schema.String },
  ClickedFragment: { slot: Schema.String, option: Schema.String },
  ClickedRun: {},
})
export type Message = typeof Message.Type

type UpdateReturn = Update.ReturnWithOutMessage<
  Model,
  Message,
  SurfaceOutMessage<KernelOp>
>

// UPDATE

export const update =
  (context: Context) =>
  (model: Model, message: Message): UpdateReturn =>
    Message.match<UpdateReturn>(message, {
      ClickedSlot: ({ slot }) => ({
        model: modifyFields(model, { maybeSlot: () => Option.some(slot) }),
      }),
      ClickedFragment: ({ slot, option }) =>
        produceOps(
          context,
          modifyFields(model, { maybeSlot: () => Option.none() }),
          [KernelOp.FillSlot({ slot, option })],
        ),
      ClickedRun: () => produceOps(context, model, [KernelOp.RunBench()]),
    })

// VIEW

type Parts<ParentMessage> = Readonly<{
  bench: Bench
  maybeOpen: Option.Option<Slot>
  context: Context
  ui: UiStrings
  send: (message: Message) => ParentMessage
  h: HtmlBuilder<ParentMessage>
}>

const openSlot = (model: Model, bench: Bench): Option.Option<Slot> =>
  pipe(
    model.maybeSlot,
    Option.flatMap(id => Array.findFirst(bench.slots, slot => slot.id === id)),
    Option.orElse(() => Array.head(emptySlots(bench))),
  )

const slotName = (context: Context, id: string): string =>
  Option.match(context.label(`slot:${id}`), {
    onNone: () => id,
    onSome: ({ name }) => name,
  })

const pieceView = <ParentMessage>(
  parts: Parts<ParentMessage>,
  piece: Piece,
): Html | string => {
  const { h, bench, context, maybeOpen, send } = parts
  if (piece._tag === 'Text') {
    return piece.look === 'plain'
      ? piece.text
      : h.span([h.Class(`code-${piece.look}`)], [piece.text])
  }
  const chosen = Record.get(bench.filled, piece.slot)
  return h.button(
    [
      h.Type('button'),
      h.Class(
        classes(
          'kernel-hole',
          Option.isSome(chosen) && 'filled',
          Option.exists(maybeOpen, slot => slot.id === piece.slot) && 'open',
        ),
      ),
      h.AriaLabel(
        `${slotName(context, piece.slot)}: ${Option.getOrElse(chosen, () => '…')}`,
      ),
      ...(context.mode === 'Edit'
        ? [h.OnClick(send(Message.ClickedSlot({ slot: piece.slot })))]
        : [h.Disabled(true)]),
    ],
    [Option.getOrElse(chosen, () => ' ? ')],
  )
}

const fileView = <ParentMessage>(
  parts: Parts<ParentMessage>,
  file: CodeFile,
): Html => {
  const { h } = parts
  return h.keyed('div')(
    file.name,
    [h.Class('kernel-file')],
    [
      h.p([h.Class('kernel-file-name')], [file.name]),
      h.pre(
        [h.Class('kernel-code')],
        Array.map(linesOf(file.code), line =>
          h.div(
            [h.Class('kernel-line')],
            Array.isReadonlyArrayNonEmpty(line)
              ? Array.map(line, piece => pieceView(parts, piece))
              : [' '],
          ),
        ),
      ),
    ],
  )
}

const chooserView = <ParentMessage>(
  parts: Parts<ParentMessage>,
): ReadonlyArray<Html> => {
  const { h, context, ui, maybeOpen, bench, send } = parts
  return context.mode !== 'Edit'
    ? []
    : Option.match(maybeOpen, {
        onNone: () => [],
        onSome: slot => [
          h.div(
            [
              h.Class('kernel-chooser'),
              h.Role('group'),
              h.AriaLabel(slotName(context, slot.id)),
            ],
            [
              h.p(
                [h.Class('kernel-chooser-title')],
                [
                  h.span(
                    [],
                    [
                      ui.kernel.slotOf(
                        Option.getOrElse(
                          Array.findFirstIndex(
                            bench.slots,
                            other => other.id === slot.id,
                          ),
                          () => 0,
                        ) + 1,
                        bench.slots.length,
                      ),
                    ],
                  ),
                  ` ${slotName(context, slot.id)}`,
                ],
              ),
              h.div(
                [h.Class('kernel-fragments')],
                Array.map(slot.options, option => {
                  const isChosen = Option.exists(
                    Record.get(bench.filled, slot.id),
                    chosen => chosen === option,
                  )
                  return h.keyed('button')(
                    `${slot.id}:${option}`,
                    [
                      h.Type('button'),
                      h.Class(
                        classes(
                          'kernel-fragment',
                          isChosen && 'chosen',
                          isGhost(
                            context,
                            KernelOp.FillSlot({ slot: slot.id, option }),
                          ) && 'ghost',
                        ),
                      ),
                      h.AriaPressed(isChosen ? 'true' : 'false'),
                      h.OnClick(
                        send(
                          Message.ClickedFragment({ slot: slot.id, option }),
                        ),
                      ),
                    ],
                    [option],
                  )
                }),
              ),
            ],
          ),
        ],
      })
}

const lineClass = (line: string): string =>
  line.startsWith('$')
    ? 'command'
    : line.startsWith('!')
      ? 'bad'
      : line.startsWith('+')
        ? 'ok'
        : 'plain'

const outputView = <ParentMessage>(
  parts: Parts<ParentMessage>,
): ReadonlyArray<Html> => {
  const { h, bench, context, ui } = parts
  return Option.match(lastRun(bench), {
    onNone: () => [],
    onSome: run => [
      h.keyed('div')(
        `run-${run.id}`,
        [h.Class('kernel-output'), h.Role('status')],
        [
          h.pre(
            [h.Class('kernel-log'), h.AriaLabel(ui.kernel.output)],
            Array.map(run.log, (line, index) =>
              h.div(
                [
                  h.Class(`kernel-log-line ${lineClass(line)}`),
                  h.Style({ animationDelay: `${index * 90}ms` }),
                ],
                [line.replace(/^[!+] ?/, '')],
              ),
            ),
          ),
          ...Option.match(context.label(`run:${run.id}`), {
            onNone: () => [],
            onSome: ({ name }) => [h.p([h.Class('kernel-verdict')], [name])],
          }),
        ],
      ),
    ],
  })
}

export const view = <ParentMessage>(
  model: Model,
  context: Context,
  ui: UiStrings,
  send: (message: Message) => ParentMessage,
  h: HtmlBuilder<ParentMessage>,
): Html =>
  Option.match(context.doc.maybeBench, {
    onNone: () => h.empty,
    onSome: bench => {
      const parts: Parts<ParentMessage> = {
        bench,
        maybeOpen: openSlot(model, bench),
        context,
        ui,
        send,
        h,
      }
      const left = emptySlots(bench).length
      return h.section(
        [h.Class('kernel-bench'), h.AriaLabel(ui.kernel.benchTab)],
        [
          h.div(
            [h.Class('kernel-files')],
            Array.map(bench.files, file => fileView(parts, file)),
          ),
          h.div(
            [h.Class('kernel-side')],
            [
              ...chooserView(parts),
              h.button(
                [
                  h.Type('button'),
                  h.Class('btn primary kernel-run'),
                  ...(context.mode === 'Edit' && left === 0
                    ? [h.OnClick(send(Message.ClickedRun()))]
                    : [h.Disabled(true)]),
                ],
                [left === 0 ? `▶ ${ui.kernel.run}` : ui.kernel.fillFirst(left)],
              ),
              ...outputView(parts),
            ],
          ),
        ],
      )
    },
  })

// SURFACE

const read = (state: SurfaceState): Option.Option<Model> =>
  state._tag === 'KernelBenchSurface' ? Option.some(state.model) : Option.none()

const toSurfaceMessage = (message: Message): SurfaceMessage =>
  SurfaceMessage.GotKernelBenchMessage({ message })

export const benchSurface: SurfaceDefinition<KernelTypes> = {
  type: 'bench',
  feature: 'bench',
  init: () => SurfaceState.KernelBenchSurface({ model: initialModel }),
  update: context => (state, message) =>
    message._tag === 'GotKernelBenchMessage'
      ? Update.foldChild({
          update: update(context),
          read,
          write: (_state: SurfaceState, next: Model): SurfaceState =>
            SurfaceState.KernelBenchSurface({ model: next }),
          toParentMessage: toSurfaceMessage,
          toParentOutMessage: (outMessage: SurfaceOutMessage<KernelOp>) =>
            outMessage,
        })(state, message.message)
      : { model: state },
  tabLabel: (_context, ui) => ui.kernel.benchTab,
  view: (slot, h) =>
    Option.match(read(slot.state), {
      onNone: () => h.empty,
      onSome: model =>
        view(
          model,
          slot.context,
          slot.ui,
          message => slot.toParentMessage(toSurfaceMessage(message)),
          h,
        ),
    }),
}

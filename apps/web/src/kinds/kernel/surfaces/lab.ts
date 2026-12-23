import { Array, Effect, Option, Schema } from 'effect'
import { Command, Update } from 'foldkit'
import type { Html, HtmlBuilder } from 'foldkit/html'
import { defineMessageUnion } from 'foldkit/message'
import { modifyFields } from 'foldkit/struct'

import type { UiStrings } from '../../../i18n/ui'
import type { SurfaceDefinition, SurfaceOutMessage } from '../../contract'
import { SurfaceMessage, SurfaceState } from '../../state'
import type { KernelTypes } from '../../types'
import {
  type CodeFile,
  KernelOp,
  type Lab,
  type LabCommand,
  recognise,
  seenOutcome,
} from '../doc'
import { type Context, classes, isGhost, produceOps } from './parts'

// Экран `lab:<id>`: ученик работает в своём терминале. Команды копируются
// кнопкой, вывод он вставляет обратно, и урок узнаёт в нём успех или
// типичную ошибку. Вставленный текст живёт только здесь: в журнал уходит
// одно имя исхода.

// MODEL

export const Model = Schema.Struct({
  draft: Schema.String,
  maybeCopied: Schema.Option(Schema.String),
})
export type Model = typeof Model.Type

export const initialModel: Model = { draft: '', maybeCopied: Option.none() }

// MESSAGE

export const Message = defineMessageUnion({
  ClickedCopy: { id: Schema.String, text: Schema.String },
  CompletedCopy: { id: Schema.String, isCopied: Schema.Boolean },
  UpdatedDraft: { value: Schema.String },
  ClickedCheck: {},
})
export type Message = typeof Message.Type

type UpdateReturn = Update.ReturnWithOutMessage<
  Model,
  Message,
  SurfaceOutMessage<KernelOp>
>

// COMMAND

export const CopyKernelLab = Command.define('CopyKernelLab', {
  args: { id: Schema.String, text: Schema.String },
  messages: [Message.CompletedCopy],
  execute: ({ id, text }) =>
    Effect.tryPromise(() => navigator.clipboard.writeText(text)).pipe(
      Effect.as(Message.CompletedCopy({ id, isCopied: true })),
      Effect.catch(() =>
        Effect.succeed(Message.CompletedCopy({ id, isCopied: false })),
      ),
    ),
})

// UPDATE

export const update =
  (context: Context) =>
  (model: Model, message: Message): UpdateReturn =>
    Message.match<UpdateReturn>(message, {
      ClickedCopy: ({ id, text }) => ({
        model,
        commands: [CopyKernelLab({ id, text })],
      }),
      CompletedCopy: ({ id, isCopied }) => ({
        model: modifyFields(model, {
          maybeCopied: () => (isCopied ? Option.some(id) : Option.none()),
        }),
      }),
      UpdatedDraft: ({ value }) => ({
        model: modifyFields(model, { draft: () => value }),
      }),
      ClickedCheck: () =>
        Option.match(
          Option.flatMap(context.doc.maybeLab, lab =>
            recognise(lab, model.draft),
          ),
          {
            onNone: () => ({ model }),
            onSome: ({ id }) =>
              produceOps(context, model, [
                KernelOp.ReportOutput({ outcome: id }),
              ]),
          },
        ),
    })

// VIEW

type Parts<ParentMessage> = Readonly<{
  model: Model
  lab: Lab
  context: Context
  ui: UiStrings
  send: (message: Message) => ParentMessage
  h: HtmlBuilder<ParentMessage>
}>

const copyButton = <ParentMessage>(
  { h, ui, model, send }: Parts<ParentMessage>,
  id: string,
  text: string,
): Html => {
  const isCopied = Option.exists(model.maybeCopied, copied => copied === id)
  return h.button(
    [
      h.Type('button'),
      h.Class('kernel-copy'),
      h.OnClick(send(Message.ClickedCopy({ id, text }))),
    ],
    [isCopied ? ui.kernel.copied : ui.kernel.copy],
  )
}

const codeView = <ParentMessage>(
  { h }: Parts<ParentMessage>,
  code: string,
): Html => h.pre([h.Class('kernel-code')], [code])

const fileView = <ParentMessage>(
  parts: Parts<ParentMessage>,
  file: CodeFile,
): Html => {
  const { h } = parts
  return h.keyed('div')(
    file.name,
    [h.Class('kernel-file')],
    [
      h.div(
        [h.Class('kernel-file-name kernel-lab-head')],
        [h.span([], [file.name]), copyButton(parts, file.name, file.code)],
      ),
      codeView(parts, file.code),
    ],
  )
}

const commandView = <ParentMessage>(
  parts: Parts<ParentMessage>,
  command: LabCommand,
  index: number,
): Html => {
  const { h, ui, context } = parts
  return h.keyed('li')(
    command.id,
    [h.Class(`kernel-file kernel-lab-step ${command.where}`)],
    [
      h.div(
        [h.Class('kernel-file-name kernel-lab-head')],
        [
          h.span(
            [],
            [command.where === 'host' ? ui.kernel.onHost : ui.kernel.inVm],
          ),
          copyButton(parts, command.id, command.code),
        ],
      ),
      ...Option.match(context.label(`cmd:${command.id}`), {
        onNone: () => [],
        onSome: ({ name }) => [
          h.p([h.Class('kernel-lab-why')], [`${index + 1}. ${name}`]),
        ],
      }),
      codeView(parts, command.code),
    ],
  )
}

const answerView = <ParentMessage>(
  parts: Parts<ParentMessage>,
): ReadonlyArray<Html> => {
  const { h, ui, model, lab, context, send } = parts
  const isReady = context.mode === 'Edit' && model.draft.trim() !== ''
  const needsHelp = Array.some(lab.outcomes, ({ id }) =>
    isGhost(context, KernelOp.ReportOutput({ outcome: id })),
  )
  return [
    h.label(
      [h.Class('kernel-chooser-title'), h.For('kernel-lab-output')],
      [ui.kernel.pasteOutput],
    ),
    h.textarea([
      h.Id('kernel-lab-output'),
      h.Class(classes('kernel-lab-output', needsHelp && 'ghost')),
      h.Rows(8),
      h.Spellcheck(false),
      h.Value(model.draft),
      h.OnInput(value => send(Message.UpdatedDraft({ value }))),
    ]),
    h.p([h.Class('kernel-lab-private')], [ui.kernel.pasteStaysHere]),
    h.button(
      [
        h.Type('button'),
        h.Class('btn primary kernel-run'),
        ...(isReady
          ? [h.OnClick(send(Message.ClickedCheck()))]
          : [h.Disabled(true)]),
      ],
      [ui.kernel.verifyOutput],
    ),
    ...Option.match(
      Option.flatMap(seenOutcome(lab), ({ id }) => context.label(`run:${id}`)),
      {
        onNone: () => [],
        onSome: ({ name }) => [
          h.p([h.Class('kernel-verdict'), h.Role('status')], [name]),
        ],
      },
    ),
  ]
}

export const view = <ParentMessage>(
  model: Model,
  context: Context,
  ui: UiStrings,
  send: (message: Message) => ParentMessage,
  h: HtmlBuilder<ParentMessage>,
): Html =>
  Option.match(context.doc.maybeLab, {
    onNone: () => h.empty,
    onSome: lab => {
      const parts: Parts<ParentMessage> = { model, lab, context, ui, send, h }
      return h.section(
        [h.Class('kernel-bench'), h.AriaLabel(ui.kernel.labTab)],
        [
          h.div(
            [h.Class('kernel-files')],
            [
              ...Array.map(lab.files, file => fileView(parts, file)),
              h.ol(
                [h.Class('kernel-lab-steps')],
                Array.map(lab.commands, (command, index) =>
                  commandView(parts, command, index),
                ),
              ),
            ],
          ),
          h.div([h.Class('kernel-side')], answerView(parts)),
        ],
      )
    },
  })

// SURFACE

const read = (state: SurfaceState): Option.Option<Model> =>
  state._tag === 'KernelLabSurface' ? Option.some(state.model) : Option.none()

const toSurfaceMessage = (message: Message): SurfaceMessage =>
  SurfaceMessage.GotKernelLabMessage({ message })

export const labSurface: SurfaceDefinition<KernelTypes> = {
  type: 'lab',
  feature: 'lab',
  init: () => SurfaceState.KernelLabSurface({ model: initialModel }),
  update: context => (state, message) =>
    message._tag === 'GotKernelLabMessage'
      ? Update.foldChild({
          update: update(context),
          read,
          write: (_state: SurfaceState, next: Model): SurfaceState =>
            SurfaceState.KernelLabSurface({ model: next }),
          toParentMessage: toSurfaceMessage,
          toParentOutMessage: (outMessage: SurfaceOutMessage<KernelOp>) =>
            outMessage,
        })(state, message.message)
      : { model: state },
  tabLabel: (_context, ui) => ui.kernel.labTab,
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

import { Array, Option, Schema } from 'effect'
import { Update } from 'foldkit'
import type { Html, HtmlBuilder } from 'foldkit/html'
import { defineMessageUnion } from 'foldkit/message'
import { modifyFields } from 'foldkit/struct'

import type { UiStrings } from '../../../i18n/ui'
import type { SurfaceDefinition, SurfaceOutMessage } from '../../contract'
import { SurfaceMessage, SurfaceState } from '../../state'
import type { KernelTypes } from '../../types'
import {
  type Bisect,
  type Commit,
  KernelOp,
  currentCommit,
  isBroken,
  stepsLeft,
  suspect,
} from '../doc'
import { type Context, classes, isGhost, produceOps } from './parts'

// Экран `bisect:<id>`: лента коммитов от старых к новым. Git сам выбирает
// середину, ученик загружает это ядро, смотрит на результат и отвечает
// good или bad.

// MODEL

export const Model = Schema.Struct({
  /** Коммит, чьё ядро ученик уже загрузил. */
  maybeBooted: Schema.Option(Schema.String),
})
export type Model = typeof Model.Type

export const initialModel: Model = { maybeBooted: Option.none() }

// MESSAGE

export const Message = defineMessageUnion({
  ClickedBoot: { hash: Schema.String },
  ClickedVerdict: { hash: Schema.String, isBad: Schema.Boolean },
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
      ClickedBoot: ({ hash }) => ({
        model: modifyFields(model, { maybeBooted: () => Option.some(hash) }),
      }),
      ClickedVerdict: ({ hash, isBad }) =>
        produceOps(
          context,
          modifyFields(model, { maybeBooted: () => Option.none() }),
          [KernelOp.MarkCommit({ hash, isBad })],
        ),
    })

// VIEW

type Parts<ParentMessage> = Readonly<{
  model: Model
  bisect: Bisect
  context: Context
  ui: UiStrings
  send: (message: Message) => ParentMessage
  h: HtmlBuilder<ParentMessage>
}>

const commitView = <ParentMessage>(
  { bisect, h }: Parts<ParentMessage>,
  commit: Commit,
  index: number,
): Html => {
  const isCurrent = Option.exists(
    currentCommit(bisect),
    current => current.hash === commit.hash,
  )
  const state =
    index <= bisect.goodIndex
      ? 'good'
      : index >= bisect.badIndex
        ? 'bad'
        : isCurrent
          ? 'current'
          : 'unknown'
  return h.keyed('li')(
    commit.hash,
    [
      h.Class(`kernel-commit ${state}`),
      ...(isCurrent ? [h.AriaCurrent('step')] : []),
    ],
    [
      h.code([], [commit.hash]),
      h.span([h.Class('kernel-commit-subject')], [commit.subject]),
      h.span(
        [h.Class('kernel-commit-state')],
        [state === 'unknown' ? '' : state === 'current' ? 'HEAD' : state],
      ),
    ],
  )
}

const verdictButton = <ParentMessage>(
  { h, send, context }: Parts<ParentMessage>,
  hash: string,
  isBad: boolean,
): Html =>
  h.button(
    [
      h.Type('button'),
      h.Class(
        classes(
          'btn',
          isGhost(context, KernelOp.MarkCommit({ hash, isBad })) && 'ghost',
        ),
      ),
      h.OnClick(send(Message.ClickedVerdict({ hash, isBad }))),
    ],
    [`git bisect ${isBad ? 'bad' : 'good'}`],
  )

const testView = <ParentMessage>(
  parts: Parts<ParentMessage>,
  commit: Commit,
): ReadonlyArray<Html> => {
  const { h, ui, model, bisect, context, send } = parts
  const isBooted = Option.exists(
    model.maybeBooted,
    hash => hash === commit.hash,
  )
  const isBad = isBroken(bisect, commit.hash)
  return [
    h.p(
      [h.Class('kernel-chooser-title')],
      [ui.kernel.bisecting(commit.hash, stepsLeft(bisect))],
    ),
    ...(isBooted
      ? [
          h.p(
            [
              h.Class(`kernel-boot-result ${isBad ? 'bad' : 'ok'}`),
              h.Role('status'),
            ],
            [isBad ? ui.kernel.bootedBad : ui.kernel.bootedGood],
          ),
          h.div(
            [h.Class('kernel-fragments')],
            [
              verdictButton(parts, commit.hash, false),
              verdictButton(parts, commit.hash, true),
            ],
          ),
        ]
      : [
          h.button(
            [
              h.Type('button'),
              h.Class('btn primary kernel-run'),
              ...(context.mode === 'Edit'
                ? [h.OnClick(send(Message.ClickedBoot({ hash: commit.hash })))]
                : [h.Disabled(true)]),
            ],
            [`▶ ${ui.kernel.bootCommit}`],
          ),
        ]),
  ]
}

export const view = <ParentMessage>(
  model: Model,
  context: Context,
  ui: UiStrings,
  send: (message: Message) => ParentMessage,
  h: HtmlBuilder<ParentMessage>,
): Html =>
  Option.match(context.doc.maybeBisect, {
    onNone: () => h.empty,
    onSome: bisect => {
      const parts: Parts<ParentMessage> = {
        model,
        bisect,
        context,
        ui,
        send,
        h,
      }
      return h.section(
        [h.Class('kernel-bench'), h.AriaLabel('git bisect')],
        [
          h.ol(
            [h.Class('kernel-commits')],
            Array.map(bisect.commits, (commit, index) =>
              commitView(parts, commit, index),
            ),
          ),
          h.div(
            [h.Class('kernel-side')],
            Option.match(currentCommit(bisect), {
              onSome: commit => testView(parts, commit),
              onNone: () =>
                Option.match(suspect(bisect), {
                  onNone: () => [],
                  onSome: commit => [
                    h.p(
                      [h.Class('kernel-verdict'), h.Role('status')],
                      [ui.kernel.firstBad(commit.hash, commit.subject)],
                    ),
                  ],
                }),
            }),
          ),
        ],
      )
    },
  })

// SURFACE

const read = (state: SurfaceState): Option.Option<Model> =>
  state._tag === 'KernelBisectSurface'
    ? Option.some(state.model)
    : Option.none()

const toSurfaceMessage = (message: Message): SurfaceMessage =>
  SurfaceMessage.GotKernelBisectMessage({ message })

export const bisectSurface: SurfaceDefinition<KernelTypes> = {
  type: 'bisect',
  feature: 'bisect',
  init: () => SurfaceState.KernelBisectSurface({ model: initialModel }),
  update: context => (state, message) =>
    message._tag === 'GotKernelBisectMessage'
      ? Update.foldChild({
          update: update(context),
          read,
          write: (_state: SurfaceState, next: Model): SurfaceState =>
            SurfaceState.KernelBisectSurface({ model: next }),
          toParentMessage: toSurfaceMessage,
          toParentOutMessage: (outMessage: SurfaceOutMessage<KernelOp>) =>
            outMessage,
        })(state, message.message)
      : { model: state },
  tabLabel: () => 'git bisect',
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

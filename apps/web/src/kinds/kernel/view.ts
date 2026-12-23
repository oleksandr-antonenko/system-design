import { Array, Option, Record } from 'effect'
import type { Html, HtmlBuilder } from 'foldkit/html'

import type { BoardSlot, Tone } from '../contract'
import type { KernelTypes } from '../types'
import { nextOnRoute } from './doc'
import type { KernelStage } from './dsl'
import { type Band, type MapLayout, type Placed, layoutOf } from './layout'
import { Message } from './message'

// Карта ядра: слои-полосы, карточки блоков, линии между ними. Сигнал — это
// номера и волна подсветки по порядку: порядок понятен и без анимации.

type Slot<ParentMessage> = BoardSlot<KernelTypes, ParentMessage>

const classes = (...names: ReadonlyArray<string | false>): string =>
  Array.filter(names, (name): name is string => name !== false).join(' ')

const percent = (value: number): string => `${value}%`

const SIGNAL_STEP_MS = 520

/** Порядковые номера блока на пути: блок может встретиться дважды
    (запрос вниз и ответ вверх). */
const ordersIn = (
  path: ReadonlyArray<string>,
  id: string,
): ReadonlyArray<number> =>
  Array.flatMap(path, (visited, index) => (visited === id ? [index + 1] : []))

/** Что показано на карте как путь: ход ученика или сигнал сцены. */
const shownPath = <ParentMessage>(
  slot: Slot<ParentMessage>,
): ReadonlyArray<string> => {
  const { context } = slot
  return Option.match(
    Option.filter(context.doc.maybeRoute, () =>
      Option.isSome(context.maybeTask),
    ),
    {
      onSome: route => Array.take(route.path, route.visited),
      onNone: () =>
        Array.flatMap(context.stage, item =>
          item._tag === 'Signal' ? item.path : [],
        ),
    },
  )
}

const ghostBlock = <ParentMessage>(
  slot: Slot<ParentMessage>,
): Option.Option<string> =>
  Option.exists(slot.context.maybeTask, task => task.isGhostShown)
    ? Option.flatMap(slot.context.doc.maybeRoute, nextOnRoute)
    : Option.none()

const toneOf = (
  stage: ReadonlyArray<KernelStage>,
  id: string,
): Option.Option<Tone> =>
  Option.flatMap(
    Array.findFirst(stage, item => item._tag === 'Highlight' && item.id === id),
    item =>
      item._tag === 'Highlight' ? Option.some(item.tone) : Option.none(),
  )

type PickState = 'pickable' | 'right' | 'wrong' | 'idle'

const pickState = <ParentMessage>(
  slot: Slot<ParentMessage>,
  id: string,
): PickState =>
  Option.match(slot.context.maybeQuiz, {
    onNone: () => 'idle',
    onSome: quiz =>
      Option.match(quiz.maybeAnswer, {
        onNone: () =>
          Array.contains(quiz.candidates, id) ? 'pickable' : 'idle',
        onSome: answer =>
          answer === id
            ? 'right'
            : Option.exists(quiz.maybePicked, picked => picked === id)
              ? 'wrong'
              : 'idle',
      }),
  })

// LINKS

const linksView = <ParentMessage>(
  slot: Slot<ParentMessage>,
  layout: MapLayout,
  path: ReadonlyArray<string>,
  h: HtmlBuilder<ParentMessage>,
): Html => {
  const positions = Record.fromEntries(
    Array.map(layout.placed, (placed): readonly [string, Placed] => [
      placed.block.id,
      placed,
    ]),
  )
  const line = (from: string, to: string, className: string) =>
    Option.match(
      Option.all([Record.get(positions, from), Record.get(positions, to)]),
      {
        onNone: () => [],
        onSome: ([start, end]) => [
          h.line([
            h.Class(className),
            h.Attribute('x1', `${start.x}`),
            h.Attribute('y1', `${start.y}`),
            h.Attribute('x2', `${end.x}`),
            h.Attribute('y2', `${end.y}`),
            h.Attribute('vector-effect', 'non-scaling-stroke'),
          ]),
        ],
      },
    )
  return h.svg(
    [
      h.Class('kernel-links'),
      h.ViewBox('0 0 100 100'),
      h.Attribute('preserveAspectRatio', 'none'),
      h.AriaHidden(true),
    ],
    [
      ...Array.flatMap(slot.context.doc.links, link =>
        line(link.from, link.to, 'kernel-link'),
      ),
      ...Array.flatMap(Array.zip(path, Array.drop(path, 1)), ([from, to]) =>
        line(from, to, 'kernel-link travelled'),
      ),
    ],
  )
}

// BLOCKS

const annotationsView = <ParentMessage>(
  slot: Slot<ParentMessage>,
  id: string,
  h: HtmlBuilder<ParentMessage>,
): ReadonlyArray<Html> =>
  Array.flatMap(slot.context.stage, item =>
    item._tag === 'Annotate' && item.id === id
      ? [
          h.span(
            [h.Class(`kernel-annotation tone-${item.tone}`)],
            [slot.context.annotationText(item.key)],
          ),
        ]
      : [],
  )

const blockView = <ParentMessage>(
  slot: Slot<ParentMessage>,
  placed: Placed,
  path: ReadonlyArray<string>,
  h: HtmlBuilder<ParentMessage>,
): Html => {
  const { context } = slot
  const { id, name, layer } = placed.block
  const orders = ordersIn(path, id)
  const pick = pickState(slot, id)
  const isRouteTask =
    context.mode === 'Edit' && Option.isSome(context.doc.maybeRoute)
  const isClickable =
    isRouteTask || (context.mode === 'Pick' && pick === 'pickable')
  const label = context.label(id)
  const tag = Option.match(context.maybeQuiz, {
    onNone: () => '',
    onSome: quiz =>
      Option.isSome(quiz.maybeAnswer) ? (quiz.tags[id] ?? '') : '',
  })
  const attributes = [
    h.Class(
      classes(
        'kernel-block',
        `layer-${layer}`,
        Option.match(toneOf(context.stage, id), {
          onNone: () => false,
          onSome: tone => `tone-${tone}`,
        }),
        Array.isReadonlyArrayNonEmpty(orders) && 'on-path',
        pick !== 'idle' && `pick-${pick}`,
        isClickable && 'clickable',
        Option.exists(context.maybeHoveredRef, ref => ref === id) && 'hovered',
        Option.exists(ghostBlock(slot), next => next === id) && 'ghost',
      ),
    ),
    h.Style({
      left: percent(placed.x),
      top: percent(placed.y),
      width: percent(placed.w),
      animationDelay: context.isReducedMotion
        ? '0ms'
        : `${((orders[0] ?? 1) - 1) * SIGNAL_STEP_MS}ms`,
    }),
  ]
  const children = [
    ...(Array.isReadonlyArrayNonEmpty(orders)
      ? [h.span([h.Class('kernel-order')], [orders.join(' · ')])]
      : []),
    h.strong([], [name]),
    ...Option.match(
      Option.flatMap(label, ({ note }) => Option.fromNullishOr(note)),
      {
        onNone: () => [],
        onSome: note => [h.span([h.Class('kernel-note')], [note])],
      },
    ),
    ...annotationsView(slot, id, h),
    ...(tag === '' ? [] : [h.span([h.Class('kernel-tag')], [tag])]),
  ]
  return isClickable
    ? h.keyed('button')(
        id,
        [
          h.Type('button'),
          ...attributes,
          h.OnClick(slot.toParentMessage(Message.ClickedBlock({ id }))),
        ],
        children,
      )
    : h.keyed('div')(id, attributes, children)
}

const bandView = <ParentMessage>(
  slot: Slot<ParentMessage>,
  band: Band,
  h: HtmlBuilder<ParentMessage>,
): Html =>
  h.keyed('div')(
    `band-${band.layer}`,
    [
      h.Class(`kernel-band layer-${band.layer}`),
      h.Style({ top: percent(band.top), height: percent(band.height) }),
    ],
    [
      h.span(
        [h.Class('kernel-band-name')],
        [
          // Карта процесса (выпуск ядра, путь патча) называет слои по-своему.
          Option.match(slot.context.label(`layer:${band.layer}`), {
            onNone: () => slot.context.ui.kernel.layer[band.layer],
            onSome: ({ name }) => name,
          }),
        ],
      ),
    ],
  )

// BOARD

export const view = <ParentMessage>(
  slot: Slot<ParentMessage>,
  h: HtmlBuilder<ParentMessage>,
): Html => {
  const layout = layoutOf(slot.context.doc)
  const path = shownPath(slot)
  return h.div(
    [
      h.Class('kernel-board'),
      h.Role('group'),
      h.AriaLabel(slot.context.ui.kernel.boardLabel),
    ],
    [
      h.keyed('div')(
        `run-${slot.model.signalRun}`,
        [h.Class('kernel-map'), h.Style({ '--kernel-rows': `${layout.rows}` })],
        [
          ...Array.map(layout.bands, band => bandView(slot, band, h)),
          linksView(slot, layout, path, h),
          ...Array.map(layout.placed, placed =>
            blockView(slot, placed, path, h),
          ),
        ],
      ),
    ],
  )
}

/** Под картой: повтор сигнала и, в задаче, кнопки плеера. */
export const instruments = <ParentMessage>(
  slot: Slot<ParentMessage>,
  h: HtmlBuilder<ParentMessage>,
): Html => {
  const { context } = slot
  const hasSignal =
    Option.isNone(context.maybeTask) &&
    Array.some(context.stage, item => item._tag === 'Signal')
  return h.div(
    [h.Class('kernel-bar')],
    [
      ...(hasSignal
        ? [
            h.button(
              [
                h.Type('button'),
                h.Class('btn'),
                h.OnClick(slot.toParentMessage(Message.ClickedReplaySignal())),
              ],
              [`▶ ${context.ui.kernel.replaySignal}`],
            ),
          ]
        : []),
      ...slot.controls(),
    ],
  )
}

import { Option } from 'effect'

import type { UiStrings } from '../../i18n/ui'
import type { BoardKind } from '../contract'
import { BoardMessage, BoardState, KindMessage, KindOp } from '../state'
import type { KernelTypes } from '../types'
import * as KernelBoard from './board'
import {
  KernelMessage,
  applyOp,
  checkGoal,
  describeOp,
  emptyKernelDoc,
  findBlock,
  resolveTarget,
} from './doc'
import { benchSurface } from './surfaces/bench'
import { bisectSurface } from './surfaces/bisect'
import { labSurface } from './surfaces/lab'
import { instruments, view } from './view'

// Вид доски «ядро» (курс Linux fundamentals): карта слоёв, по которой бежит
// сигнал, стенд с кодом драйвера и журналом ядра, git bisect, свой терминал.

const renderMessage = (
  ui: UiStrings,
  message: KernelMessage,
  name: (id: string) => string,
): string =>
  KernelMessage.match(message, {
    BlockUnknown: ({ id }) => ui.kernel.blockUnknown(name(id)),
    NoRoute: () => ui.kernel.noPractice,
    RouteFinished: () => ui.kernel.routeFinished,
    WrongTurn: ({ from, to }) => ui.kernel.wrongTurn(name(from), name(to)),
    RouteUnfinished: ({ left }) => ui.kernel.routeUnfinished(left),
    NoBench: () => ui.kernel.noPractice,
    FragmentUnknown: () => ui.kernel.noPractice,
    SlotsEmpty: ({ count }) => ui.kernel.fillFirst(count),
    NotRun: () => ui.kernel.notRun,
    RunFailed: ({ run }) => name(`run:${run}`),
    NoBisect: () => ui.kernel.noPractice,
    CommitNotTested: () => ui.kernel.commitNotTested,
    BisectUnfinished: ({ left }) => ui.kernel.bisectUnfinished(left),
    WrongCulprit: ({ hash }) => ui.kernel.wrongCulprit(hash),
    NoLab: () => ui.kernel.noPractice,
    NotReported: () => ui.kernel.notReported,
  })

export const kernel: BoardKind<KernelTypes> = {
  id: 'kernel',

  empty: emptyKernelDoc,
  apply: applyOp,
  run: doc => doc,

  checkGoal: (doc, _run, goal) => ({
    ...checkGoal(doc, goal),
    focusNodes: [],
    focusEdges: [],
  }),
  isHiddenGoal: () => false,
  solvedGoalText: () => Option.none(),
  outcome: () => [],
  taskHeading: ui => ui.kernel.taskHeading,
  taskHowTo: ui => ui.kernel.taskHowTo,
  pickHowTo: ui => ui.kernel.pickHowTo,
  solveFirst: ui => ui.kernel.solveFirst,

  proseContext: doc => doc,
  annotationInput: doc => doc,
  resolveTarget,
  stage: {
    targets: item => (item._tag === 'Signal' ? item.path : [item.id]),
    annotationKey: item =>
      item._tag === 'Annotate' ? Option.some(item.key) : Option.none(),
    describe: item =>
      item._tag === 'Signal'
        ? `Signal ${item.path.join(' → ')}`
        : `${item._tag} ${item.id}`,
  },
  targetName: (doc, target) =>
    Option.match(findBlock(doc, target), {
      onNone: () => target,
      onSome: ({ name }) => name,
    }),
  describeOp,
  moveStage: () => [],
  renderMessage: (_locale, ui, message, name) =>
    renderMessage(ui, message, name),

  op: {
    wrap: op => KindOp.KernelOp({ op }),
    unwrap: stored =>
      stored._tag === 'KernelOp' ? Option.some(stored.op) : Option.none(),
  },
  message: {
    wrap: message => KindMessage.KernelMessage({ message }),
    unwrap: stored =>
      stored._tag === 'KernelMessage'
        ? Option.some(stored.message)
        : Option.none(),
  },

  board: {
    init: KernelBoard.initialModel,
    state: {
      wrap: model => BoardState.KernelBoard({ model }),
      unwrap: stored =>
        stored._tag === 'KernelBoard'
          ? Option.some(stored.model)
          : Option.none(),
    },
    message: {
      wrap: message => BoardMessage.GotKernelBoardMessage({ message }),
      unwrap: stored =>
        stored._tag === 'GotKernelBoardMessage'
          ? Option.some(stored.message)
          : Option.none(),
    },
    update: KernelBoard.update,
    pressDelete: KernelBoard.pressDelete,
    interrupt: model => model,
    replay: KernelBoard.replay,
    frame: model => model,
    view,
    instruments,
  },
  surfaces: [benchSurface, bisectSurface, labSurface],

  quizzes: ['PickDevice'],
  picture: () => Option.none(),
}

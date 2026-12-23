import { Array, Option, Record, Result, Schema, pipe } from 'effect'
import { defineTaggedUnion } from 'foldkit/schema'
import { modifyFields } from 'foldkit/struct'

// Документ вида «ядро» (курс Linux fundamentals): карта блоков по слоям и
// состояние практики шага. Практика бывает четырёх видов:
// - маршрут: ученик проводит сигнал по блокам карты;
// - стенд: в коде пропуски, ученик выбирает фрагменты и запускает, а в ответ
//   получает вывод сборки и журнал ядра;
// - bisect: поиск сломавшего коммита делением пополам;
// - терминал: ученик работает на своём компьютере и вставляет вывод, а урок
//   узнаёт в нём успех или типичную ошибку.
// Стенд ничего не компилирует: исходы запуска автор описывает заранее, по
// одному на каждую типичную ошибку. Первый подходящий исход и показывается.

// MODEL

export const Layer = Schema.Literals(['user', 'boot', 'kernel', 'driver', 'hw'])
export type Layer = typeof Layer.Type

/** Порядок слоёв на карте сверху вниз. */
export const layers: ReadonlyArray<Layer> = Layer.literals

export const Block = Schema.Struct({
  id: Schema.String,
  layer: Layer,
  name: Schema.String,
})
export type Block = typeof Block.Type

export const Link = Schema.Struct({ from: Schema.String, to: Schema.String })
export type Link = typeof Link.Type

/** Маршрут задачи: `path` — верный путь, `visited` — сколько уже пройдено
    вместе с первым блоком. */
export const Route = Schema.Struct({
  path: Schema.Array(Schema.String),
  visited: Schema.Number,
})
export type Route = typeof Route.Type

export const CodeFile = Schema.Struct({
  name: Schema.String,
  /** Код с пропусками вида `{{slot}}`. */
  code: Schema.String,
})
export type CodeFile = typeof CodeFile.Type

export const Slot = Schema.Struct({
  id: Schema.String,
  options: Schema.Array(Schema.String),
})
export type Slot = typeof Slot.Type

export const Filled = Schema.Record(Schema.String, Schema.String)
export type Filled = typeof Filled.Type

/** Исход запуска. Подпись урока `run:<id>` объясняет его словами. */
export const RunOutcome = Schema.Struct({
  id: Schema.String,
  /** Какие фрагменты должны стоять; пусто — подходит всегда. */
  when: Schema.Record(Schema.String, Schema.Array(Schema.String)),
  /** Проверки, которые этот запуск проходит. */
  passes: Schema.Array(Schema.String),
  /** Вывод. Первый знак строки задаёт вид: `$` команда, `!` ошибка,
      `+` успех; остальное — обычная строка. */
  log: Schema.Array(Schema.String),
})
export type RunOutcome = typeof RunOutcome.Type

export const Bench = Schema.Struct({
  id: Schema.String,
  files: Schema.Array(CodeFile),
  slots: Schema.Array(Slot),
  outcomes: Schema.Array(RunOutcome),
  filled: Filled,
  /** Последний запуск. Правка кода его сбрасывает. */
  maybeRun: Schema.Option(Schema.String),
})
export type Bench = typeof Bench.Type

export const Commit = Schema.Struct({
  hash: Schema.String,
  subject: Schema.String,
})
export type Commit = typeof Commit.Type

/** Коммиты от старого к новому: первый заведомо рабочий, последний
    заведомо сломан, `culprit` — первый сломанный. */
export const Bisect = Schema.Struct({
  commits: Schema.Array(Commit),
  culprit: Schema.String,
  goodIndex: Schema.Number,
  badIndex: Schema.Number,
})
export type Bisect = typeof Bisect.Type

/** Команды одного места: своего компьютера или виртуальной машины. */
export const LabCommand = Schema.Struct({
  id: Schema.String,
  where: Schema.Literals(['host', 'vm']),
  code: Schema.String,
})
export type LabCommand = typeof LabCommand.Type

/** Что урок узнаёт в выводе ученика. Подпись `run:<id>` объясняет словами. */
export const LabOutcome = Schema.Struct({
  id: Schema.String,
  /** Все эти куски есть в выводе; пусто — подходит любой вывод. */
  needles: Schema.Array(Schema.String),
  passes: Schema.Array(Schema.String),
  /** Настоящий вывод такого случая: по нему урок проверяют тесты. */
  sample: Schema.String,
})
export type LabOutcome = typeof LabOutcome.Type

export const Lab = Schema.Struct({
  id: Schema.String,
  files: Schema.Array(CodeFile),
  commands: Schema.Array(LabCommand),
  outcomes: Schema.Array(LabOutcome),
  /** Узнанный исход. Сам вывод ученика документ не хранит. */
  maybeSeen: Schema.Option(Schema.String),
})
export type Lab = typeof Lab.Type

export const KernelDoc = Schema.Struct({
  blocks: Schema.Array(Block),
  links: Schema.Array(Link),
  maybeRoute: Schema.Option(Route),
  maybeBench: Schema.Option(Bench),
  maybeBisect: Schema.Option(Bisect),
  maybeLab: Schema.Option(Lab),
})
export type KernelDoc = typeof KernelDoc.Type

export const emptyKernelDoc: KernelDoc = {
  blocks: [],
  links: [],
  maybeRoute: Option.none(),
  maybeBench: Option.none(),
  maybeBisect: Option.none(),
  maybeLab: Option.none(),
}

// OPERATIONS

export const KernelOp = defineTaggedUnion({
  ResetMap: {},
  AddBlock: { block: Block },
  RemoveBlock: { id: Schema.String },
  AddLink: { link: Link },
  SetRoute: { path: Schema.Array(Schema.String) },
  SetBench: { bench: Bench },
  SetBisect: { bisect: Bisect },
  SetLab: { lab: Lab },
  // Ходы ученика
  Visit: { id: Schema.String },
  FillSlot: { slot: Schema.String, option: Schema.String },
  RunBench: {},
  MarkCommit: { hash: Schema.String, isBad: Schema.Boolean },
  ReportOutput: { outcome: Schema.String },
})
export type KernelOp = typeof KernelOp.Type

export const sameOp = Schema.toEquivalence(KernelOp)

// MESSAGES

export const KernelMessage = defineTaggedUnion({
  BlockUnknown: { id: Schema.String },
  NoRoute: {},
  RouteFinished: {},
  WrongTurn: { from: Schema.String, to: Schema.String },
  RouteUnfinished: { left: Schema.Number },
  NoBench: {},
  FragmentUnknown: {},
  SlotsEmpty: { count: Schema.Number },
  NotRun: {},
  RunFailed: { run: Schema.String },
  NoBisect: {},
  CommitNotTested: {},
  BisectUnfinished: { left: Schema.Number },
  WrongCulprit: { hash: Schema.String },
  NoLab: {},
  NotReported: {},
})
export type KernelMessage = typeof KernelMessage.Type

// GOALS

export const KernelGoal = defineTaggedUnion({
  /** Сигнал прошёл весь маршрут. */
  Arrived: {},
  /** Последний запуск стенда прошёл проверку. */
  Passes: { check: Schema.String },
  /** Bisect назвал настоящего виновника. */
  CulpritFound: {},
  /** В выводе, который вставил ученик, есть нужное. */
  Reported: { check: Schema.String },
})
export type KernelGoal = typeof KernelGoal.Type

// QUERIES

export const findBlock = (doc: KernelDoc, id: string): Option.Option<Block> =>
  Array.findFirst(doc.blocks, block => block.id === id)

const nameOf = (doc: KernelDoc, id: string): string =>
  Option.match(findBlock(doc, id), {
    onNone: () => id,
    onSome: ({ name }) => name,
  })

export const lastVisited = (route: Route): Option.Option<string> =>
  Array.get(route.path, route.visited - 1)

export const nextOnRoute = (route: Route): Option.Option<string> =>
  Array.get(route.path, route.visited)

export const emptySlots = (bench: Bench): ReadonlyArray<Slot> =>
  Array.filter(bench.slots, slot => !Record.has(bench.filled, slot.id))

const matches = (outcome: RunOutcome, filled: Filled): boolean =>
  Array.every(Record.toEntries(outcome.when), ([slot, options]) =>
    Option.exists(Record.get(filled, slot), chosen =>
      Array.contains(options, chosen),
    ),
  )

export const outcomeFor = (bench: Bench): Option.Option<RunOutcome> =>
  Array.findFirst(bench.outcomes, outcome => matches(outcome, bench.filled))

export const lastRun = (bench: Bench): Option.Option<RunOutcome> =>
  Option.flatMap(bench.maybeRun, id =>
    Array.findFirst(bench.outcomes, outcome => outcome.id === id),
  )

/** Коммит, который bisect предлагает проверить сейчас. */
export const currentCommit = (bisect: Bisect): Option.Option<Commit> =>
  bisect.badIndex - bisect.goodIndex <= 1
    ? Option.none()
    : Array.get(
        bisect.commits,
        Math.floor((bisect.goodIndex + bisect.badIndex) / 2),
      )

const indexOfCommit = (bisect: Bisect, hash: string): number =>
  Option.getOrElse(
    Array.findFirstIndex(bisect.commits, commit => commit.hash === hash),
    () => -1,
  )

/** Сломан ли коммит на самом деле: что покажет загрузка. */
export const isBroken = (bisect: Bisect, hash: string): boolean =>
  indexOfCommit(bisect, hash) >= indexOfCommit(bisect, bisect.culprit)

/** Сколько проверок осталось в худшем случае. */
export const stepsLeft = (bisect: Bisect): number =>
  Math.ceil(Math.log2(Math.max(1, bisect.badIndex - bisect.goodIndex)))

export const suspect = (bisect: Bisect): Option.Option<Commit> =>
  Option.isSome(currentCommit(bisect))
    ? Option.none()
    : Array.get(bisect.commits, bisect.badIndex)

/** Верные ходы bisect от начала до конца: решение задачи. */
export const bisectSolution = (bisect: Bisect): ReadonlyArray<KernelOp> =>
  Option.match(currentCommit(bisect), {
    onNone: () => [],
    onSome: ({ hash }) => {
      const isBad = isBroken(bisect, hash)
      return [
        KernelOp.MarkCommit({ hash, isBad }),
        ...bisectSolution(narrowed(bisect, hash, isBad)),
      ]
    },
  })

const narrowed = (bisect: Bisect, hash: string, isBad: boolean): Bisect => {
  const index = indexOfCommit(bisect, hash)
  return modifyFields(bisect, {
    goodIndex: good => (isBad ? good : index),
    badIndex: bad => (isBad ? index : bad),
  })
}

// Терминал при копировании переносит длинные строки, поэтому пробелы и
// переносы при сравнении не важны.
const squeezed = (text: string): string => text.replace(/\s+/g, '')

export const recognise = (
  lab: Lab,
  output: string,
): Option.Option<LabOutcome> => {
  const text = squeezed(output)
  return Array.findFirst(lab.outcomes, ({ needles }) =>
    Array.every(needles, needle => text.includes(squeezed(needle))),
  )
}

export const seenOutcome = (lab: Lab): Option.Option<LabOutcome> =>
  Option.flatMap(lab.maybeSeen, id =>
    Array.findFirst(lab.outcomes, outcome => outcome.id === id),
  )

// APPLY

type Applied = Result.Result<KernelDoc, KernelMessage>

const withBlocks = (
  doc: KernelDoc,
  ids: ReadonlyArray<string>,
  next: () => KernelDoc,
): Applied =>
  pipe(
    Array.findFirst(ids, id => Option.isNone(findBlock(doc, id))),
    Option.match({
      onNone: () => Result.succeed(next()),
      onSome: id => Result.fail(KernelMessage.BlockUnknown({ id })),
    }),
  )

const visit = (doc: KernelDoc, id: string): Applied =>
  Option.match(doc.maybeRoute, {
    onNone: () => Result.fail(KernelMessage.NoRoute()),
    onSome: route =>
      Option.match(nextOnRoute(route), {
        onNone: () => Result.fail(KernelMessage.RouteFinished()),
        onSome: expected =>
          expected === id
            ? Result.succeed(
                modifyFields(doc, {
                  maybeRoute: () =>
                    Option.some(
                      modifyFields(route, { visited: count => count + 1 }),
                    ),
                }),
              )
            : Result.fail(
                KernelMessage.WrongTurn({
                  from: nameOf(
                    doc,
                    Option.getOrElse(lastVisited(route), () => ''),
                  ),
                  to: nameOf(doc, id),
                }),
              ),
      }),
  })

const onBench = (
  doc: KernelDoc,
  change: (bench: Bench) => Result.Result<Bench, KernelMessage>,
): Applied =>
  Option.match(doc.maybeBench, {
    onNone: () => Result.fail(KernelMessage.NoBench()),
    onSome: bench =>
      Result.map(change(bench), next =>
        modifyFields(doc, { maybeBench: () => Option.some(next) }),
      ),
  })

const fill = (
  bench: Bench,
  slotId: string,
  option: string,
): Result.Result<Bench, KernelMessage> =>
  Array.some(
    bench.slots,
    slot => slot.id === slotId && Array.contains(slot.options, option),
  )
    ? Result.succeed(
        modifyFields(bench, {
          filled: filled => Record.set(filled, slotId, option),
          maybeRun: () => Option.none(),
        }),
      )
    : Result.fail(KernelMessage.FragmentUnknown())

const runBench = (bench: Bench): Result.Result<Bench, KernelMessage> =>
  Array.match(emptySlots(bench), {
    onNonEmpty: left =>
      Result.fail(KernelMessage.SlotsEmpty({ count: left.length })),
    onEmpty: () =>
      Result.succeed(
        modifyFields(bench, {
          maybeRun: () => Option.map(outcomeFor(bench), ({ id }) => id),
        }),
      ),
  })

const mark = (doc: KernelDoc, hash: string, isBad: boolean): Applied =>
  Option.match(doc.maybeBisect, {
    onNone: () => Result.fail(KernelMessage.NoBisect()),
    onSome: bisect =>
      Option.exists(currentCommit(bisect), commit => commit.hash === hash)
        ? Result.succeed(
            modifyFields(doc, {
              maybeBisect: () => Option.some(narrowed(bisect, hash, isBad)),
            }),
          )
        : Result.fail(KernelMessage.CommitNotTested()),
  })

const report = (doc: KernelDoc, outcomeId: string): Applied =>
  Option.match(
    Option.filter(doc.maybeLab, ({ outcomes }) =>
      Array.some(outcomes, ({ id }) => id === outcomeId),
    ),
    {
      onNone: () => Result.fail(KernelMessage.NoLab()),
      onSome: lab =>
        Result.succeed(
          modifyFields(doc, {
            maybeLab: () =>
              Option.some(
                modifyFields(lab, { maybeSeen: () => Option.some(outcomeId) }),
              ),
          }),
        ),
    },
  )

export const applyOp = (doc: KernelDoc, op: KernelOp): Applied =>
  KernelOp.match<Applied>(op, {
    ResetMap: () => Result.succeed(emptyKernelDoc),
    AddBlock: ({ block }) =>
      Result.succeed(
        modifyFields(doc, {
          blocks: blocks => [
            ...Array.filter(blocks, other => other.id !== block.id),
            block,
          ],
        }),
      ),
    RemoveBlock: ({ id }) =>
      withBlocks(doc, [id], () =>
        modifyFields(doc, {
          blocks: blocks => Array.filter(blocks, block => block.id !== id),
          links: links =>
            Array.filter(links, link => link.from !== id && link.to !== id),
        }),
      ),
    AddLink: ({ link }) =>
      withBlocks(doc, [link.from, link.to], () =>
        modifyFields(doc, { links: links => [...links, link] }),
      ),
    SetRoute: ({ path }) =>
      withBlocks(doc, path, () =>
        modifyFields(doc, {
          maybeRoute: () => Option.some({ path, visited: 1 }),
        }),
      ),
    SetBench: ({ bench }) =>
      Result.succeed(
        modifyFields(doc, { maybeBench: () => Option.some(bench) }),
      ),
    SetBisect: ({ bisect }) =>
      Result.succeed(
        modifyFields(doc, { maybeBisect: () => Option.some(bisect) }),
      ),
    SetLab: ({ lab }) =>
      Result.succeed(modifyFields(doc, { maybeLab: () => Option.some(lab) })),
    Visit: ({ id }) => visit(doc, id),
    FillSlot: ({ slot, option }) =>
      onBench(doc, bench => fill(bench, slot, option)),
    RunBench: () => onBench(doc, runBench),
    MarkCommit: ({ hash, isBad }) => mark(doc, hash, isBad),
    ReportOutput: ({ outcome }) => report(doc, outcome),
  })

// GOAL CHECKS

export type GoalResult = Readonly<{
  met: boolean
  maybeFailure: Option.Option<KernelMessage>
}>

const met: GoalResult = { met: true, maybeFailure: Option.none() }

const failed = (message: KernelMessage): GoalResult => ({
  met: false,
  maybeFailure: Option.some(message),
})

export const checkGoal = (doc: KernelDoc, goal: KernelGoal): GoalResult =>
  KernelGoal.match<GoalResult>(goal, {
    Arrived: () =>
      Option.match(doc.maybeRoute, {
        onNone: () => failed(KernelMessage.NoRoute()),
        onSome: ({ path, visited }) =>
          visited >= path.length
            ? met
            : failed(
                KernelMessage.RouteUnfinished({ left: path.length - visited }),
              ),
      }),
    Passes: ({ check }) =>
      Option.match(doc.maybeBench, {
        onNone: () => failed(KernelMessage.NoBench()),
        onSome: bench =>
          Option.match(lastRun(bench), {
            onNone: () => failed(KernelMessage.NotRun()),
            onSome: run =>
              Array.contains(run.passes, check)
                ? met
                : failed(KernelMessage.RunFailed({ run: run.id })),
          }),
      }),
    CulpritFound: () =>
      Option.match(doc.maybeBisect, {
        onNone: () => failed(KernelMessage.NoBisect()),
        onSome: bisect =>
          Option.match(suspect(bisect), {
            onNone: () =>
              failed(
                KernelMessage.BisectUnfinished({ left: stepsLeft(bisect) }),
              ),
            onSome: ({ hash }) =>
              hash === bisect.culprit
                ? met
                : failed(KernelMessage.WrongCulprit({ hash })),
          }),
      }),
    Reported: ({ check }) =>
      Option.match(doc.maybeLab, {
        onNone: () => failed(KernelMessage.NoLab()),
        onSome: lab =>
          Option.match(seenOutcome(lab), {
            onNone: () => failed(KernelMessage.NotReported()),
            onSome: ({ id, passes }) =>
              Array.contains(passes, check)
                ? met
                : failed(KernelMessage.RunFailed({ run: id })),
          }),
      }),
  })

// TARGETS

const benchTargets = (bench: Bench): ReadonlyArray<string> => [
  ...Array.map(bench.slots, slot => `slot:${slot.id}`),
  ...Array.map(bench.outcomes, outcome => `run:${outcome.id}`),
]

const labTargets = (lab: Lab): ReadonlyArray<string> => [
  ...Array.map(lab.commands, command => `cmd:${command.id}`),
  ...Array.map(lab.outcomes, outcome => `run:${outcome.id}`),
]

export const resolveTarget = (
  doc: KernelDoc,
  target: string,
): Option.Option<string> =>
  Array.findFirst(
    [
      ...Array.map(doc.blocks, block => block.id),
      ...Array.map(doc.blocks, block => `layer:${block.layer}`),
      ...Option.match(doc.maybeBench, {
        onNone: () => [],
        onSome: benchTargets,
      }),
      ...Option.match(doc.maybeLab, {
        onNone: () => [],
        onSome: labTargets,
      }),
    ],
    known => known === target,
  )

// JOURNAL

/** Строка журнала. Ответы задачи (маршрут, виновник) в неё не попадают. */
export const describeOp = (op: KernelOp): string =>
  KernelOp.match(op, {
    ResetMap: () => 'Reset',
    AddBlock: ({ block }) => `AddBlock ${block.id} [${block.layer}]`,
    RemoveBlock: ({ id }) => `RemoveBlock ${id}`,
    AddLink: ({ link }) => `AddLink ${link.from} — ${link.to}`,
    SetRoute: ({ path }) => `SetRoute from ${path[0] ?? ''}`,
    SetBench: ({ bench }) =>
      `SetBench ${Array.map(bench.files, file => file.name).join(', ')}`,
    SetBisect: ({ bisect }) => `SetBisect ${bisect.commits.length} commits`,
    SetLab: ({ lab }) => `SetLab ${lab.id}`,
    Visit: ({ id }) => `Visit ${id}`,
    FillSlot: ({ slot, option }) => `FillSlot ${slot} = ${option}`,
    RunBench: () => 'RunBench',
    MarkCommit: ({ hash, isBad }) =>
      `git bisect ${isBad ? 'bad' : 'good'} ${hash}`,
    ReportOutput: ({ outcome }) => `ReportOutput ${outcome}`,
  })

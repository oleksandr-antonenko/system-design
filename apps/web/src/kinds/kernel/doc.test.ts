import { Array, Option, Result } from 'effect'
import { describe, expect, test } from 'vitest'

import { loadedDefinitions } from '../../courses/registry'
import {
  type KernelDoc,
  KernelGoal,
  KernelOp,
  applyOp,
  bisectSolution,
  checkGoal,
  currentCommit,
  emptyKernelDoc,
  recognise,
  suspect,
} from './doc'
import {
  bench,
  bisectOf,
  block,
  chain,
  commit,
  file,
  fillAndRun,
  inVm,
  lab,
  reportOutput,
  route,
  setBisect,
  walk,
} from './dsl'
import { layoutOf } from './layout'
import { holesOf, linesOf } from './surfaces/code'

const play = (start: KernelDoc, ops: ReadonlyArray<KernelOp>): KernelDoc =>
  Array.reduce(ops, start, (doc, op) => Result.getOrThrow(applyOp(doc, op)))

const refusal = (doc: KernelDoc, op: KernelOp): string =>
  Result.match(applyOp(doc, op), {
    onSuccess: () => 'applied',
    onFailure: ({ _tag }) => _tag,
  })

describe('route', () => {
  const start = play(emptyKernelDoc, [
    block('app', 'user', 'App'),
    block('kernel', 'kernel', 'Kernel'),
    block('disk', 'hw', 'Disk'),
    ...chain('app', 'kernel', 'disk'),
    route('app', 'kernel', 'disk'),
  ])

  test('a skipped block is refused and the way stays where it was', () => {
    expect(refusal(start, KernelOp.Visit({ id: 'disk' }))).toBe('WrongTurn')
    expect(checkGoal(start, KernelGoal.Arrived()).met).toBe(false)
  })

  test('the whole way meets the goal, one more step is refused', () => {
    const done = play(start, walk('app', 'kernel', 'disk'))
    expect(checkGoal(done, KernelGoal.Arrived()).met).toBe(true)
    expect(refusal(done, KernelOp.Visit({ id: 'app' }))).toBe('RouteFinished')
  })
})

describe('bench', () => {
  const start = play(emptyKernelDoc, [
    bench('demo', {
      files: [file('a.c', 'return {{result}};')],
      slots: { result: ['0', '-1'] },
      outcomes: {
        bad: { when: { result: '-1' }, log: '! no' },
        good: { passes: ['ok'], log: '+ yes' },
      },
    }),
  ])
  const goal = KernelGoal.Passes({ check: 'ok' })

  test('an empty gap does not run', () => {
    expect(refusal(start, KernelOp.RunBench())).toBe('SlotsEmpty')
  })

  test('a mistake shows its own outcome', () => {
    const failed = play(start, fillAndRun({ result: '-1' }))
    expect(checkGoal(failed, goal).maybeFailure).toMatchObject(
      Option.some({ _tag: 'RunFailed', run: 'bad' }),
    )
  })

  test('editing the code after a good run asks to run again', () => {
    const passed = play(start, fillAndRun({ result: '0' }))
    expect(checkGoal(passed, goal).met).toBe(true)
    const edited = play(passed, [
      KernelOp.FillSlot({ slot: 'result', option: '0' }),
    ])
    expect(checkGoal(edited, goal).maybeFailure).toMatchObject(
      Option.some({ _tag: 'NotRun' }),
    )
  })
})

describe('bisect', () => {
  const history = Array.makeBy(13, index =>
    commit(`c${index}`, `change ${index}`),
  )

  test.each(Array.makeBy(12, index => `c${index + 1}`))(
    'honest answers find %s in at most four tests',
    culprit => {
      const bisect = bisectOf(culprit, history)
      const solution = bisectSolution(bisect)
      const done = play(emptyKernelDoc, [setBisect(bisect), ...solution])
      expect(solution.length).toBeLessThanOrEqual(4)
      expect(checkGoal(done, KernelGoal.CulpritFound()).met).toBe(true)
    },
  )

  test('a wrong answer names an innocent commit', () => {
    const bisect = bisectOf('c9', history)
    const lie = play(emptyKernelDoc, [
      setBisect(bisect),
      KernelOp.MarkCommit({ hash: 'c6', isBad: true }),
      KernelOp.MarkCommit({ hash: 'c3', isBad: false }),
      KernelOp.MarkCommit({ hash: 'c4', isBad: false }),
      KernelOp.MarkCommit({ hash: 'c5', isBad: false }),
    ])
    expect(
      Option.flatMap(lie.maybeBisect, suspect).pipe(
        Option.map(({ hash }) => hash),
      ),
    ).toEqual(Option.some('c6'))
    expect(checkGoal(lie, KernelGoal.CulpritFound()).met).toBe(false)
  })

  test('only the commit git picked can be answered', () => {
    const bisect = bisectOf('c9', history)
    const start = play(emptyKernelDoc, [setBisect(bisect)])
    expect(Option.map(currentCommit(bisect), ({ hash }) => hash)).toEqual(
      Option.some('c6'),
    )
    expect(
      refusal(start, KernelOp.MarkCommit({ hash: 'c2', isBad: true })),
    ).toBe('CommitNotTested')
  })
})

describe('lab', () => {
  const start = play(emptyKernelDoc, [
    lab('demo', {
      commands: [inVm('look', 'dmesg')],
      outcomes: {
        crashed: { has: ['Unable to handle'], sample: 'Unable to handle' },
        loaded: {
          has: ['first: hello'],
          passes: ['ok'],
          sample: 'first: hello',
        },
        unknown: { sample: 'ls' },
      },
    }),
  ])
  const goal = KernelGoal.Reported({ check: 'ok' })
  const outcomeOf = (output: string): string =>
    Option.match(
      Option.flatMap(start.maybeLab, spec => recognise(spec, output)),
      { onNone: () => 'none', onSome: ({ id }) => id },
    )

  test('a line the terminal wrapped is still recognised', () => {
    expect(outcomeOf('[    3.1] first: he\nllo')).toBe('loaded')
  })

  test('an error wins over a success in the same output', () => {
    expect(outcomeOf('first: hello\nUnable to handle')).toBe('crashed')
  })

  test('nothing is met before the report, a wrong output explains itself', () => {
    expect(checkGoal(start, goal).maybeFailure).toMatchObject(
      Option.some({ _tag: 'NotReported' }),
    )
    expect(
      checkGoal(play(start, reportOutput('unknown')), goal).maybeFailure,
    ).toMatchObject(Option.some({ _tag: 'RunFailed', run: 'unknown' }))
    expect(checkGoal(play(start, reportOutput('loaded')), goal).met).toBe(true)
  })
})

describe('layout', () => {
  test('layers go from programs down to hardware, five blocks take two rows', () => {
    const doc = play(emptyKernelDoc, [
      block('hw', 'hw', 'HW'),
      ...Array.map(['a', 'b', 'c', 'd', 'e'], id => block(id, 'kernel', id)),
      block('app', 'user', 'App'),
    ])
    const layout = layoutOf(doc)
    expect(Array.map(layout.bands, band => band.layer)).toEqual([
      'user',
      'kernel',
      'hw',
    ])
    expect(layout.rows).toBe(4)
  })
})

describe('code', () => {
  test('gaps, comments and strings are told apart', () => {
    expect(linesOf('x("a", {{gap}}); /* why */')).toEqual([
      [
        { _tag: 'Text', text: 'x(', look: 'plain' },
        { _tag: 'Text', text: '"a"', look: 'string' },
        { _tag: 'Text', text: ', ', look: 'plain' },
        { _tag: 'Hole', slot: 'gap' },
        { _tag: 'Text', text: '); ', look: 'plain' },
        { _tag: 'Text', text: '/* why */', look: 'comment' },
      ],
    ])
  })
})

// CONTENT

const benches = Array.flatMap(loadedDefinitions(), ({ definition }) =>
  definition.board === 'kernel'
    ? Array.flatMap(definition.steps, step =>
        Array.flatMap(step.ops, op =>
          op._tag === 'SetBench'
            ? [[definition.slug, op.bench, definition.labels] as const]
            : [],
        ),
      )
    : [],
)

describe.each(benches)('bench of %s', (_slug, spec, labels) => {
  const holes = Array.flatMap(spec.files, ({ code }) => holesOf(code))

  test('every gap has options and every option list has a gap', () => {
    expect([...holes].sort()).toEqual(
      Array.map(spec.slots, slot => slot.id).sort(),
    )
  })

  test('outcomes name real fragments', () => {
    spec.outcomes.forEach(outcome =>
      Object.entries(outcome.when).forEach(([slotId, options]) => {
        const slot = spec.slots.find(({ id }) => id === slotId)
        options.forEach(option =>
          expect(slot?.options, `${outcome.id}.${slotId}`).toContain(option),
        )
      }),
    )
  })

  test('every gap and outcome is explained, every outcome can happen', () => {
    spec.slots.forEach(({ id }) => expect(labels).toContain(`slot:${id}`))
    spec.outcomes.forEach(({ id }) => expect(labels).toContain(`run:${id}`))

    const nothingFilled: ReadonlyArray<Readonly<Record<string, string>>> = [{}]
    const fillings = Array.reduce(spec.slots, nothingFilled, (all, slot) =>
      Array.flatMap(all, filled =>
        Array.map(slot.options, option => ({ ...filled, [slot.id]: option })),
      ),
    )
    const seen = Array.map(fillings, filled => {
      const done = play(emptyKernelDoc, [
        KernelOp.SetBench({ bench: spec }),
        ...fillAndRun(filled),
      ])
      return Option.getOrThrow(
        Option.flatMap(done.maybeBench, ({ maybeRun }) => maybeRun),
      )
    })
    expect([...new Set(seen)].sort()).toEqual(
      Array.map(spec.outcomes, ({ id }) => id).sort(),
    )
    // Успех — ровно одна расстановка: иначе ошибка сошла бы за решение.
    const last = Option.getOrThrow(Array.last(spec.outcomes)).id
    expect(seen.filter(id => id === last)).toHaveLength(1)
  })
})

const labs = Array.flatMap(loadedDefinitions(), ({ definition }) =>
  definition.board === 'kernel'
    ? Array.flatMap(definition.steps, step =>
        Array.flatMap(step.ops, op =>
          op._tag === 'SetLab'
            ? [[definition.slug, op.lab, definition.labels] as const]
            : [],
        ),
      )
    : [],
)

describe.each(labs)('lab of %s', (_slug, spec, labels) => {
  test('every command and outcome is explained', () => {
    spec.commands.forEach(({ id }) => expect(labels).toContain(`cmd:${id}`))
    spec.outcomes.forEach(({ id }) => expect(labels).toContain(`run:${id}`))
  })

  test('the sample of each outcome is recognised as that outcome', () => {
    spec.outcomes.forEach(({ id, sample }) =>
      expect(
        Option.map(recognise(spec, sample), outcome => outcome.id),
        id,
      ).toEqual(Option.some(id)),
    )
  })

  test('the last outcome catches any other output and passes nothing', () => {
    const last = Option.getOrThrow(Array.last(spec.outcomes))
    expect(last.needles).toEqual([])
    expect(last.passes).toEqual([])
  })
})

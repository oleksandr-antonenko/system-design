import {
  Goal,
  block,
  chain,
  highlight,
  kernel,
  reset,
  route,
  signal,
  walk,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 9: виртуальная память. Измерено: 4 ГБ запрошено, занято 13 МБ; после
// записи в 100 МБ занято 116 МБ. Страница на Apple Silicon — 16 КБ.

const TOUCH = ['app', 'mmu', 'fault', 'alloc', 'ram'] as const

// Без линий: в задаче порядок ищет ученик.
const PARTS = [
  block('app', 'user', 'Browser'),
  block('alloc', 'kernel', 'Page allocator'),
  block('fault', 'kernel', 'Page fault handler'),
  block('ram', 'hw', 'RAM'),
  block('mmu', 'hw', 'MMU'),
]

export default defineLesson(kernel, {
  slug: 'virtual-memory',
  labels: ['app', 'other', 'mmu', 'fault', 'alloc', 'ram'],
  steps: [
    {
      id: 'own-map',
      ops: [
        block('app', 'user', 'Browser'),
        block('other', 'user', 'Editor'),
        block('mmu', 'hw', 'MMU'),
        block('ram', 'hw', 'RAM'),
        ...chain('app', 'mmu', 'ram'),
        ...chain('other', 'mmu'),
      ],
      stage: [signal('app', 'mmu', 'ram')],
    },
    { id: 'table', ops: [], stage: [highlight('mmu', 'info')] },
    { id: 'pages', ops: [], stage: [signal('mmu', 'ram')] },
    {
      id: 'same-address',
      ops: [],
      stage: [highlight('mmu', 'info')],
      quiz: {
        id: 'same',
        kind: 'Choice',
        candidates: ['shared', 'separate', 'error'],
        answer: 'separate',
      },
    },
    { id: 'credit', ops: [], stage: [highlight('app', 'info')] },
    {
      id: 'promise',
      ops: [
        block('fault', 'kernel', 'Page fault handler'),
        block('alloc', 'kernel', 'Page allocator'),
        ...chain('fault', 'alloc'),
      ],
      stage: [highlight('fault', 'info')],
    },
    {
      id: 'touch',
      ops: [reset(), ...PARTS, route(...TOUCH)],
      stage: [],
      task: {
        id: 'touch',
        palette: [],
        goals: [{ id: 'arrived', goal: Goal.Arrived() }],
        solution: walk(...TOUCH),
      },
    },
    { id: 'empty', ops: [], stage: [highlight('ram', 'bad')] },
    { id: 'summary', ops: [], stage: [signal(...TOUCH)] },
  ],
})

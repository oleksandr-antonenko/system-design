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

// Урок 7: процесс. Порядок fork, exec, exit, wait снят через strace с
// настоящего bash, который запускает ls.

const LIFE = ['shell', 'fork', 'exec', 'ls', 'exit', 'wait'] as const

// Без линий: в задаче порядок ищет ученик.
const PARTS = [
  block('shell', 'user', 'Shell'),
  block('ls', 'user', 'ls'),
  block('exec', 'kernel', 'exec'),
  block('wait', 'kernel', 'wait'),
  block('fork', 'kernel', 'fork'),
  block('exit', 'kernel', 'exit'),
]

export default defineLesson(kernel, {
  slug: 'process',
  labels: ['shell', 'ls', 'fork', 'exec', 'exit', 'wait'],
  steps: [
    {
      id: 'recipe',
      ops: [block('shell', 'user', 'Shell'), block('ls', 'user', 'ls')],
      stage: [highlight('ls', 'info')],
    },
    { id: 'number', ops: [], stage: [highlight('ls', 'info')] },
    {
      id: 'copy',
      ops: [block('fork', 'kernel', 'fork'), ...chain('shell', 'fork')],
      stage: [signal('shell', 'fork')],
    },
    {
      id: 'replace',
      ops: [block('exec', 'kernel', 'exec'), ...chain('fork', 'exec', 'ls')],
      stage: [signal('shell', 'fork', 'exec', 'ls')],
    },
    {
      id: 'end',
      ops: [
        block('exit', 'kernel', 'exit'),
        block('wait', 'kernel', 'wait'),
        ...chain('ls', 'exit', 'wait', 'shell'),
      ],
      stage: [signal('ls', 'exit', 'wait', 'shell')],
    },
    { id: 'asleep', ops: [], stage: [highlight('shell', 'info')] },
    {
      id: 'stuck',
      ops: [],
      stage: [highlight('ls', 'warn')],
      quiz: {
        id: 'unkillable',
        kind: 'Choice',
        candidates: ['rights', 'driver', 'virus'],
        answer: 'driver',
      },
    },
    {
      id: 'live',
      ops: [reset(), ...PARTS, route(...LIFE)],
      stage: [],
      task: {
        id: 'live',
        palette: [],
        goals: [{ id: 'arrived', goal: Goal.Arrived() }],
        solution: walk(...LIFE),
      },
    },
    { id: 'summary', ops: [], stage: [signal(...LIFE)] },
  ],
})

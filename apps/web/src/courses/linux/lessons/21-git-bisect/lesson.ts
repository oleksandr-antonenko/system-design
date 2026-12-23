import {
  Goal,
  bisectOf,
  block,
  chain,
  commit,
  highlight,
  kernel,
  setBisect,
  signal,
  solveBisect,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 21: git bisect. Коммиты учебные. Виновник выглядит невинно, а рядом
// есть коммит про экран, на который хочется показать пальцем.

const HISTORY = bisectOf('9c41e7a', [
  commit('1f0a2b3', 'Linux 7.3 (screen works)'),
  commit('2d7c9e1', 'docs: fix a typo'),
  commit('3b81f04', 'wifi: brcmfmac: add new firmware names'),
  commit('47aa6d2', 'nvme-apple: shorten the timeout'),
  commit('5e93c18', 'pwm: apple: use a helper'),
  commit('60bd4f7', 'drm/apple: rename a variable'),
  commit('7712ae9', 'ASoC: apple: add a volume limit'),
  commit('88f35c0', 'arm64: dts: apple: sort nodes'),
  commit('9c41e7a', 'power: apple: turn off unused domains'),
  commit('a5d20b6', 'input: touchpad: smoother scrolling'),
  commit('b0e74c3', 'drm/apple: support HDR brightness'),
  commit('c62f918', 'mm: small cleanup'),
  commit('d39ab54', 'Linux 7.4-rc1 (screen is black)'),
])

export default defineLesson(kernel, {
  slug: 'git-bisect',
  labels: ['layer:user', 'layer:kernel', 'layer:hw', 'good', 'bad', 'middle'],
  steps: [
    {
      id: 'broken',
      ops: [
        block('good', 'user', 'Linux 7.3'),
        block('bad', 'hw', 'Linux 7.4-rc1'),
        ...chain('good', 'bad'),
      ],
      stage: [highlight('good', 'ok'), highlight('bad', 'bad')],
    },
    {
      id: 'halves',
      ops: [
        block('middle', 'kernel', 'Middle commit'),
        ...chain('good', 'middle', 'bad'),
      ],
      stage: [
        highlight('good', 'ok'),
        highlight('middle', 'info'),
        highlight('bad', 'bad'),
      ],
    },
    {
      id: 'count',
      ops: [],
      stage: [highlight('middle', 'info')],
      quiz: {
        id: 'how-many',
        kind: 'Choice',
        candidates: ['fourteen', 'hundred', 'thousands'],
        answer: 'fourteen',
      },
    },
    {
      id: 'find',
      ops: [setBisect(HISTORY)],
      stage: [],
      task: {
        id: 'find',
        palette: [],
        surfaces: ['bisect:screen'],
        goals: [{ id: 'culprit', goal: Goal.CulpritFound() }],
        solution: solveBisect(HISTORY),
      },
    },
    { id: 'summary', ops: [], stage: [signal('good', 'middle', 'bad')] },
  ],
})

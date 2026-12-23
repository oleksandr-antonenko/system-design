import {
  Goal,
  bench,
  block,
  chain,
  file,
  fillAndRun,
  highlight,
  kernel,
  signal,
} from '../../../../kinds/kernel/dsl'
import { defineLesson } from '../../../../lesson/dsl'

// Урок 10: page cache. Сроки 5 и 30 секунд — dirty_writeback_centisecs и
// dirty_expire_centisecs по умолчанию. Обрыв питания учебный.

const IN_PLACE = 'notes.txt'
const BESIDE = 'notes.tmp'
const REMOVE = 'rm notes.txt; mv notes.tmp notes.txt'
const RENAME = 'mv notes.tmp notes.txt'

export default defineLesson(kernel, {
  slug: 'page-cache',
  labels: [
    'editor',
    'vfs',
    'cache',
    'fs',
    'ssd',
    'slot:target',
    'slot:flush',
    'slot:finish',
    'run:torn',
    'run:gap',
    'run:empty',
    'run:safe',
  ],
  steps: [
    {
      id: 'fast',
      ops: [
        block('editor', 'user', 'Text editor'),
        block('vfs', 'kernel', 'VFS'),
        block('cache', 'kernel', 'Page cache'),
        block('fs', 'kernel', 'btrfs'),
        block('ssd', 'hw', 'SSD'),
        ...chain('editor', 'vfs', 'cache', 'fs', 'ssd'),
      ],
      stage: [signal('editor', 'vfs', 'cache')],
    },
    { id: 'later', ops: [], stage: [signal('cache', 'fs', 'ssd')] },
    {
      id: 'reading',
      ops: [],
      stage: [signal('cache', 'vfs', 'editor')],
      quiz: {
        id: 'free-memory',
        kind: 'Choice',
        candidates: ['leak', 'cache', 'more'],
        answer: 'cache',
      },
    },
    { id: 'layers', ops: [], stage: [highlight('vfs', 'info')] },
    { id: 'danger', ops: [], stage: [highlight('cache', 'bad')] },
    { id: 'sync', ops: [], stage: [signal('cache', 'fs', 'ssd')] },
    { id: 'rename', ops: [], stage: [highlight('fs', 'info')] },
    {
      id: 'save',
      ops: [
        bench('save', {
          files: [
            file(
              'save.sh',
              `
# 1. write the new text
cat new-text > {{target}}

# 2. make sure it is on the disk
{{flush}}

# 3. put it in place
{{finish}}`,
            ),
          ],
          slots: {
            target: [IN_PLACE, BESIDE],
            flush: ['# nothing', 'sync notes.tmp'],
            finish: [REMOVE, RENAME],
          },
          outcomes: {
            torn: {
              when: { target: IN_PLACE },
              log: `
# the power goes off during step 1
$ cat notes.txt
! half of the new text, the old text is gone`,
            },
            gap: {
              when: { finish: REMOVE },
              log: `
# the power goes off between rm and mv
$ cat notes.txt
! cat: notes.txt: No such file or directory`,
            },
            empty: {
              when: { flush: '# nothing' },
              log: `
# the power goes off a second after step 3
$ ls -l notes.txt
! 0 notes.txt
# the new name reached the disk, the text did not`,
            },
            safe: {
              passes: ['safe'],
              log: `
# the power goes off at any moment
$ cat notes.txt
+ the whole old text or the whole new text`,
            },
          },
        }),
      ],
      stage: [],
      task: {
        id: 'save',
        palette: [],
        surfaces: ['bench:save'],
        goals: [{ id: 'safe', goal: Goal.Passes({ check: 'safe' }) }],
        solution: fillAndRun({
          target: BESIDE,
          flush: 'sync notes.tmp',
          finish: RENAME,
        }),
      },
    },
    {
      id: 'summary',
      ops: [],
      stage: [signal('editor', 'vfs', 'cache', 'fs', 'ssd')],
    },
  ],
})

import { Option } from 'effect'
import type { HtmlBuilder } from 'foldkit/html'
import {
  Command,
  click,
  expect,
  given,
  role,
  scene,
  text,
  type as typeInto,
} from 'foldkit/scene'
import { describe, test } from 'vitest'

import processLesson from '../../courses/linux/lessons/07-process/lesson'
import kernelModule from '../../courses/linux/lessons/13-kernel-module/lesson'
import gitBisect from '../../courses/linux/lessons/21-git-bisect/lesson'
import ownModule from '../../courses/linux/lessons/25-own-module/lesson'
import type { LessonDefinition } from '../../lesson/dsl'
import * as Player from '../../lesson/player'
import { lessonView, loadedEntry } from '../../lesson/view'
import type { KernelTypes } from '../types'

// Виды практики глазами ученика: путь по карте, код с запуском, bisect, свой
// терминал.

const sceneOf = (lesson: LessonDefinition<KernelTypes>) => {
  const entry = Option.getOrThrow(loadedEntry('linux', lesson.slug))
  return {
    update: (model: Player.Model, message: Player.Message) =>
      Player.updateWith(lesson)(model, message),
    view: (model: Player.Model, h: HtmlBuilder<Player.Message>) =>
      lessonView(lesson, entry, model, { locale: 'ru', prefersDark: false }, h),
  }
}

// По имени шага, а не по номеру: экраны в уроки добавляют.
const stepIndex = (lesson: LessonDefinition<KernelTypes>, id: string) => {
  const index = lesson.steps.findIndex(step => step.id === id)
  if (index < 0) throw new Error(`no step "${id}" in ${lesson.slug}`)
  return index
}

const at = (
  lesson: LessonDefinition<KernelTypes>,
  stepId: string,
  quiz: string,
): Player.Model => ({
  ...Player.init('linux', lesson, 0),
  quizzes: { [quiz]: { picked: '', isCorrect: true } },
  step: stepIndex(lesson, stepId),
})

const press = (name: string | RegExp) => click(role('button', { name }))

describe('kernel lessons', () => {
  test('a wrong turn on the map is explained, the right way solves the task', () => {
    scene(
      sceneOf(processLesson),
      given(at(processLesson, 'live', 'unkillable')),
      press(/^exec/),
      expect(text(/После «Shell» ещё не «exec»/)).toExist(),
      Command.resolve(
        Player.WaitBeforeHidingToast,
        Player.Message.CompletedWaitBeforeHidingToast({ serial: 1 }),
      ),
      press(/^fork/),
      press(/^exec/),
      press(/^ls/),
      press(/^exit/),
      press(/^wait/),
      press('Проверить'),
      expect(text(/Терминал узнал результат/)).toExist(),
    )
  })

  test('a build error is shown and explained, the fixed code loads', () => {
    scene(
      sceneOf(kernelModule),
      given(at(kernelModule, 'hello', 'null-in-kernel')),
      press('printf'),
      press('0'),
      press('MODULE_LICENSE("GPL");'),
      press('▶ Запустить'),
      expect(text(/call to undeclared library function/)).toExist(),
      expect(text(/printf живёт в библиотеке C/)).toExist(),
      press(/^Чем писать в журнал ядра/),
      press('pr_info'),
      press('▶ Запустить'),
      expect(text(/Модуль вошёл в ядро/)).toExist(),
      press('Проверить'),
      expect(text(/Из таких же частей состоит любой driver/)).toExist(),
    )
  })

  test('own terminal: a pasted error is explained, a pasted log solves the task', () => {
    const output = role('textbox', { name: 'Вставьте сюда вывод' })
    scene(
      sceneOf(ownModule),
      given({
        ...Player.init('linux', ownModule, 0),
        step: stepIndex(ownModule, 'write'),
      }),
      typeInto(output, 'ERROR: modpost: first.ko: missing MODULE_LICENSE()'),
      press('Проверить вывод'),
      expect(text(/Код верный, но нет лицензии/)).toExist(),
      typeInto(output, '[ 1.1] first: hello\n[ 1.2] first: bye'),
      press('Проверить вывод'),
      expect(text(/Модуль вошёл и вышел/)).toExist(),
      press('Проверить'),
      expect(text(/Вы написали код ядра/)).toExist(),
    )
  })

  test('bisect: boot, look at the screen, answer', () => {
    scene(
      sceneOf(gitBisect),
      given(at(gitBisect, 'find', 'how-many')),
      press('▶ Собрать и загрузить это ядро'),
      expect(text('Ядро загрузилось, экран работает.')).toExist(),
      press('git bisect good'),
      press('▶ Собрать и загрузить это ядро'),
      expect(text('Ядро загрузилось, но экран чёрный.')).toExist(),
      press('git bisect bad'),
      press('▶ Собрать и загрузить это ядро'),
      expect(text('Ядро загрузилось, экран работает.')).toExist(),
      press('git bisect good'),
      press('▶ Собрать и загрузить это ядро'),
      expect(text('Ядро загрузилось, но экран чёрный.')).toExist(),
      press('git bisect bad'),
      expect(text(/Git называет первый сломанный коммит: 9c41e7a/)).toExist(),
      press('Проверить'),
      expect(text(/питание экрана сочли лишним/)).toExist(),
    )
  })
})

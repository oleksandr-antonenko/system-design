import type { KernelStrings } from './types'

export const kernelRu: KernelStrings = {
  taskHeading: 'Практика',
  taskHowTo:
    'Ошибаться можно сколько угодно: каждая ошибка подскажет, что не так.',
  pickHowTo: 'Нажмите блок на карте.',
  solveFirst: 'Сначала решите задачу',

  boardLabel: 'Карта системы',
  layer: {
    user: 'Программы (user space)',
    boot: 'Загрузка',
    kernel: 'Ядро (kernel space)',
    driver: 'Драйверы, часть ядра',
    hw: 'Железо',
  },
  replaySignal: 'Повторить путь',

  benchTab: 'Код и запуск',
  slotOf: (index, count) => `Пропуск ${index} из ${count}.`,
  run: 'Запустить',
  fillFirst: count => `Осталось пропусков: ${count}`,
  output: 'Вывод запуска',

  bisecting: (hash, left) =>
    `Git выбрал середину: ${hash}. Осталось проверок: ${left}.`,
  bootCommit: 'Собрать и загрузить это ядро',
  bootedGood: 'Ядро загрузилось, экран работает.',
  bootedBad: 'Ядро загрузилось, но экран чёрный.',
  firstBad: (hash, subject) =>
    `Git называет первый сломанный коммит: ${hash} «${subject}».`,

  labTab: 'Ваш терминал',
  onHost: 'На вашем компьютере',
  inVm: 'Внутри виртуальной машины',
  copy: 'Скопировать',
  copied: 'Скопировано',
  pasteOutput: 'Вставьте сюда вывод',
  pasteStaysHere: 'Текст проверяет сама страница, он никуда не отправляется.',
  verifyOutput: 'Проверить вывод',

  blockUnknown: name => `Блока «${name}» нет на карте.`,
  noPractice: 'В этом шаге такого действия нет.',
  routeFinished: 'Путь уже пройден до конца.',
  wrongTurn: (from, to) =>
    `После «${from}» ещё не «${to}». Что идёт между ними?`,
  routeUnfinished: left => `Путь не закончен, осталось шагов: ${left}.`,
  notRun: 'Заполните пропуски и нажмите «Запустить».',
  commitNotTested: 'Сейчас git проверяет другой коммит.',
  bisectUnfinished: left => `Виновник ещё не найден, проверок: ${left}.`,
  wrongCulprit: hash =>
    `Коммит ${hash} не виноват: один из ответов good или bad был неверным. Отмените ход и сверьтесь с тем, что показал экран.`,
  notReported: 'Выполните команды, вставьте вывод и нажмите «Проверить вывод».',
}

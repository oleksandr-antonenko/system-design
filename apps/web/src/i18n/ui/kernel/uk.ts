import type { KernelStrings } from './types'

export const kernelUk: KernelStrings = {
  taskHeading: 'Практика',
  taskHowTo:
    'Помилятися можна скільки завгодно: кожна помилка підкаже, що не так.',
  pickHowTo: 'Натисніть блок на карті.',
  solveFirst: 'Спершу розв’яжіть задачу',

  boardLabel: 'Карта системи',
  layer: {
    user: 'Програми (user space)',
    boot: 'Завантаження',
    kernel: 'Ядро (kernel space)',
    driver: 'Драйвери, частина ядра',
    hw: 'Залізо',
  },
  replaySignal: 'Повторити шлях',

  benchTab: 'Код і запуск',
  slotOf: (index, count) => `Пропуск ${index} з ${count}.`,
  run: 'Запустити',
  fillFirst: count => `Залишилося пропусків: ${count}`,
  output: 'Вивід запуску',

  bisecting: (hash, left) =>
    `Git вибрав середину: ${hash}. Залишилося перевірок: ${left}.`,
  bootCommit: 'Зібрати й завантажити це ядро',
  bootedGood: 'Ядро завантажилося, екран працює.',
  bootedBad: 'Ядро завантажилося, але екран чорний.',
  firstBad: (hash, subject) =>
    `Git називає перший зламаний коміт: ${hash} «${subject}».`,

  labTab: 'Ваш термінал',
  onHost: 'На вашому комп’ютері',
  inVm: 'Усередині віртуальної машини',
  copy: 'Скопіювати',
  copied: 'Скопійовано',
  pasteOutput: 'Вставте сюди вивід',
  pasteStaysHere: 'Текст перевіряє сама сторінка, він нікуди не надсилається.',
  verifyOutput: 'Перевірити вивід',

  blockUnknown: name => `Блока «${name}» немає на карті.`,
  noPractice: 'У цьому кроці такої дії немає.',
  routeFinished: 'Шлях уже пройдено до кінця.',
  wrongTurn: (from, to) => `Після «${from}» ще не «${to}». Що йде між ними?`,
  routeUnfinished: left => `Шлях не завершено, залишилося кроків: ${left}.`,
  notRun: 'Заповніть пропуски й натисніть «Запустити».',
  commitNotTested: 'Зараз git перевіряє інший коміт.',
  bisectUnfinished: left => `Винуватця ще не знайдено, перевірок: ${left}.`,
  wrongCulprit: hash =>
    `Коміт ${hash} не винен: одна з відповідей good чи bad була хибною. Скасуйте хід і звіртеся з тим, що показав екран.`,
  notReported:
    'Виконайте команди, вставте вивід і натисніть «Перевірити вивід».',
}

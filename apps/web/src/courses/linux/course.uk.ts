import type { CourseText } from '../model'
import type course from './course'

export default {
  title: 'Linux fundamentals',
  tagline:
    'Як влаштоване ядро, навіщо його перезбирають і як написати драйвер: на прикладі Linux для MacBook',
  modules: {
    map: 'Карта системи',
    build: 'Своє ядро',
    inside: 'Усередині ядра',
    drivers: 'Драйвери',
    porting: 'Портування на MacBook',
    hands: 'Власними руками',
  },
} satisfies CourseText<typeof course>

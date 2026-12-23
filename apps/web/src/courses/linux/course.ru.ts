import type { CourseText } from '../model'
import type course from './course'

export default {
  title: 'Linux fundamentals',
  tagline:
    'Как устроено ядро, зачем его пересобирают и как написать драйвер: на примере Linux для MacBook',
  modules: {
    map: 'Карта системы',
    build: 'Своё ядро',
    inside: 'Внутри ядра',
    drivers: 'Драйверы',
    porting: 'Портирование на MacBook',
    hands: 'Своими руками',
  },
} satisfies CourseText<typeof course>

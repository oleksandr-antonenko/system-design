import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'virtual-machine',
  module: 'hands',
  order: 24,
  available: true,
  locales: ['ru', 'en'],
  unlocks: ['lab.terminal'],
})

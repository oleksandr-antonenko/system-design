import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'kernel',
  module: 'map',
  order: 1,
  available: true,
  locales: ['ru', 'en'],
  unlocks: ['bench.code'],
})

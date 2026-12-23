import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'mmio',
  module: 'drivers',
  order: 16,
  available: true,
  locales: ['ru', 'en'],
})

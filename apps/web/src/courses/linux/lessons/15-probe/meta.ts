import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'probe',
  module: 'drivers',
  order: 15,
  available: true,
  locales: ['ru', 'en'],
})

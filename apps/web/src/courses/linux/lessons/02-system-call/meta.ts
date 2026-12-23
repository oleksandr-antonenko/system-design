import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'system-call',
  module: 'map',
  order: 2,
  available: true,
  locales: ['ru', 'en'],
})

import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'suspend',
  module: 'inside',
  order: 12,
  available: true,
  locales: ['ru', 'en'],
})

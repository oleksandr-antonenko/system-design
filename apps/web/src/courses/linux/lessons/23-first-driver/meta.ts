import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'first-driver',
  module: 'porting',
  order: 23,
  available: true,
  locales: ['ru', 'en'],
})

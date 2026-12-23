import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'oops',
  module: 'porting',
  order: 20,
  available: true,
  locales: ['ru', 'en'],
})

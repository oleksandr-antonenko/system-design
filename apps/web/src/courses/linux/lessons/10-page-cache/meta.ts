import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'page-cache',
  module: 'inside',
  order: 10,
  available: true,
  locales: ['ru', 'en'],
})

import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'process',
  module: 'inside',
  order: 7,
  available: true,
  locales: ['ru', 'en'],
})

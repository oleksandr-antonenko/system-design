import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'scheduler',
  module: 'inside',
  order: 8,
  available: true,
  locales: ['ru', 'en'],
})

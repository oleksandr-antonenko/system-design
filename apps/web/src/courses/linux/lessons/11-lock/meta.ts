import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'lock',
  module: 'inside',
  order: 11,
  available: true,
  locales: ['ru', 'en'],
})

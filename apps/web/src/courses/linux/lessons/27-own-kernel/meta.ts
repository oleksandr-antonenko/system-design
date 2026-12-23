import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'own-kernel',
  module: 'hands',
  order: 27,
  available: true,
  locales: ['ru', 'en'],
})

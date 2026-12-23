import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'own-patch',
  module: 'hands',
  order: 28,
  available: true,
  locales: ['ru', 'en'],
})

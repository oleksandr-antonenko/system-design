import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'own-module',
  module: 'hands',
  order: 25,
  available: true,
  locales: ['ru', 'en'],
})

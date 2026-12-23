import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'kernel-module',
  module: 'drivers',
  order: 13,
  available: true,
  locales: ['ru', 'en'],
})

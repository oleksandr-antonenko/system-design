import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'kernel-release',
  module: 'build',
  order: 6,
  available: true,
  locales: ['ru', 'en'],
})

import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'kernel-config',
  module: 'build',
  order: 5,
  available: true,
  locales: ['ru', 'en'],
})

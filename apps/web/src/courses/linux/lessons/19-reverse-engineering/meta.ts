import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'reverse-engineering',
  module: 'porting',
  order: 19,
  available: true,
  locales: ['ru', 'en'],
})

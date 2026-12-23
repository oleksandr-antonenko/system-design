import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'distribution',
  module: 'map',
  order: 3,
  available: true,
  locales: ['ru', 'en'],
})

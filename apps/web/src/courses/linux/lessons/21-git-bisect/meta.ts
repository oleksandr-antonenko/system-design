import { defineLessonMeta } from '../../../model'
import course from '../../course'

export default defineLessonMeta(course, {
  slug: 'git-bisect',
  module: 'porting',
  order: 21,
  available: true,
  locales: ['ru', 'en'],
  unlocks: ['bisect.commits'],
})

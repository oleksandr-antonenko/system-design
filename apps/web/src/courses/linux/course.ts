import { defineCourse } from '../model'
import { LinuxFeature } from './features'

// Курс «Linux fundamentals» (план docs/plans/linux-course.md, OpenSpec
// add-linux-course): ядро, сборка, драйверы и портирование на MacBook.

export default defineCourse({
  id: 'linux',
  order: 5,
  board: 'kernel',
  modules: ['map', 'build', 'inside', 'drivers', 'porting', 'hands'],
  features: LinuxFeature.literals,
  locales: ['uk', 'ru', 'en', 'lt'],
  recommendsDesktop: true,
})

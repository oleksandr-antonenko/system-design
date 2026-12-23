import type { CourseText } from '../model'
import type course from './course'

export default {
  title: 'Linux fundamentals',
  tagline:
    'How the kernel works, why people build new ones and how to write a driver, with Linux on a MacBook as the example',
  modules: {
    map: 'Map of the system',
    build: 'Your own kernel',
    inside: 'Inside the kernel',
    drivers: 'Drivers',
    porting: 'Porting to a MacBook',
    hands: 'With your own hands',
  },
} satisfies CourseText<typeof course>

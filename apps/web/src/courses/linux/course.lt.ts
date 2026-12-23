import type { CourseText } from '../model'
import type course from './course'

export default {
  title: 'Linux fundamentals',
  tagline:
    'Kaip veikia branduolys, kodėl jis surenkamas iš naujo ir kaip parašyti tvarkyklę: Linux „MacBook“ kompiuteryje pavyzdys',
  modules: {
    map: 'Sistemos žemėlapis',
    build: 'Savas branduolys',
    inside: 'Branduolio viduje',
    drivers: 'Tvarkyklės',
    porting: 'Perkėlimas į „MacBook“',
    hands: 'Savo rankomis',
  },
} satisfies CourseText<typeof course>

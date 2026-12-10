import type { Quiz } from '../domain'
import { slugOf } from '@/domains/shared/domain'

export const QUIZZES: readonly Quiz[] = [
  {
    slug: slugOf('straten'),
    title: 'Ken je straten',
    description: 'Je krijgt een straatnaam, jij wijst hem aan op een kaart zonder namen. Leer zo alle straten van Blaasveld kennen.',
  },
]

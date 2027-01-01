import type { Quiz } from '../domain'
import { slugOf } from '@/domains/shared/domain'

export const QUIZZES: readonly Quiz[] = [
  {
    slug: slugOf('straten'),
    title: 'Ken je straten',
    description: 'Je krijgt een straatnaam, jij wijst hem aan op een kaart zonder namen. Leer zo alle straten van Blaasveld kennen.',
    picture: '/images/spellen/quiz-straten.webp',
  },
  {
    slug: slugOf('geschiedenis'),
    title: 'Ken je geschiedenis',
    description: 'Meerkeuzevragen over negen eeuwen Blaasveld, van ridder Sigerius tot het Broekventje.',
    picture: '/images/spellen/quiz-geschiedenis.webp',
  },
]

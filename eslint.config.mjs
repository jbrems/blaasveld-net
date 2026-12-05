import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'
import jbrems from 'eslint-config-jbrems'

const outerLayers = ['@/app/*', '@/ui/*', '@/composition/*']

const domainLayerBoundaries = {
  files: ['src/domains/**/domain/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['**/application/**', '**/infrastructure/**'], message: 'The domain layer must not depend on outer layers.' },
        { group: [...outerLayers, 'next', 'next/*', 'react', 'react-dom'], message: 'The domain layer must stay framework-free.' },
      ],
    }],
  },
}

const applicationLayerBoundaries = {
  files: ['src/domains/**/application/**/*.ts'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['**/infrastructure/**'], message: 'Application services depend on repository interfaces, not implementations.' },
        { group: [...outerLayers, 'next', 'next/*', 'react', 'react-dom'], message: 'The application layer must stay framework-free.' },
      ],
    }],
  },
}

const uiBoundaries = {
  files: ['src/ui/**/*.{ts,tsx}', 'src/app/**/*.{ts,tsx}'],
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [
        { group: ['**/infrastructure/**'], message: 'Presentation code reads data through @/composition, never from infrastructure directly.' },
      ],
    }],
  },
}

export default defineConfig([
  ...nextVitals,
  ...nextTypescript,
  jbrems,
  domainLayerBoundaries,
  applicationLayerBoundaries,
  uiBoundaries,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
])

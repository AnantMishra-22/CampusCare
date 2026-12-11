import eslint from '@eslint/js'
import tseslint from 'typescript-eslint'

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**', 'test-results/**', 'playwright-report/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.mjs', 'e2e/**/*.mjs'],
    languageOptions: { globals: { document: 'readonly', process: 'readonly', localStorage: 'readonly' } },
  },
)

export default [
  {
    ignores: ['coverage/**', 'node_modules/**', '.netlify/**']
  },
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module'
    },
    rules: {
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
      complexity: ['error', 10],
      'max-depth': ['error', 3]
    }
  }
];

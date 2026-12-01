export default {
  testEnvironment: 'node',
  transform: {},
  moduleFileExtensions: ['js', 'json'],
  coverageDirectory: 'coverage',
  testMatch: ['<rootDir>/tests/**/*.test.js'],
  collectCoverageFrom: [
    'public/js/modules/**/*.js',
    'src/server/**/*.js',
    '!public/js/modules/ui.js',
    '!public/js/modules/sample-data.js',
    '!src/server/server.js'
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100
    }
  },
  coverageReporters: ['text', 'lcov', 'clover', 'html']
};

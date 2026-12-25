module.exports = {
  clearMocks: true,
  preset: 'ts-jest',
  testEnvironment: 'node',
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/', '<rootDir>/out/', '<rootDir>/.webpack/'],

  moduleNameMapper: {
    // The same shortcuts of tsconfig.json.
    '^@/(backend|config|frontend)/(.*)$': '<rootDir>/src/$1/$2',
    '^@/(events|loaders|scrapper)/(.*)$': '<rootDir>/src/backend/$1/$2',
    '^@/(components|global|hooks|icons|libs|page|static|types|utils)/(.*)$': '<rootDir>/src/frontend/$1/$2',
    '\\.(jpg|ico|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/__mocks__/fileMock.js',
  },

  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageReporters: ['text-summary', 'lcov'],

  // The floor only goes up. It sits at today's value, and the goal is 100%.
  coverageThreshold: {
    global: { branches: 6.6, functions: 7.4, lines: 9.7, statements: 10.3 },
  },
};

module.exports = {
  clearMocks: true,
  preset: 'ts-jest',
  testEnvironment: 'node',
  testPathIgnorePatterns: ['<rootDir>/node_modules/', '<rootDir>/dist/', '<rootDir>/out/', '<rootDir>/.webpack/'],

  moduleNameMapper: {
    '^@/(backend|config)/(.*)$': '<rootDir>/src/$1/$2',
    '\\.(jpg|ico|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/__mocks__/fileMock.js',
  },

  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts'],
  coverageReporters: ['text-summary', 'lcov'],

  // The floor only goes up. It sits at today's value, and the goal is 100%.
  coverageThreshold: {
    global: { branches: 3.5, functions: 3.3, lines: 6.1, statements: 6.4 },
  },
};

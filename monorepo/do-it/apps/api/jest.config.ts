/* eslint-disable */
export default {
  displayName: 'api',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }]
  },
  moduleFileExtensions: ['js', 'json', 'ts', 'html'],
  coverageDirectory: '../../coverage/apps/api',
  moduleDirectories: ['node_modules', 'src'],
  collectCoverageFrom: ['**/*.(t|j)s']
};

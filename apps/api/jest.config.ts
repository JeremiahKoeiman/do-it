/* eslint-disable */
export default {
  displayName: 'api',
  preset: '../../jest.preset.js',
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }],
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  coverageDirectory: '../../coverage/apps/api',
};

// module.exports = {
//   preset: 'ts-jest',
//   clearMocks: true,
//   verbose: true,
//   moduleFileExtensions: ['js', 'json', 'ts'],
//   moduleDirectories: ['node_modules', 'src'],
//   rootDir: 'src',
//   roots: ['<rootDir>/'],
//   testRegex: '.*\\.spec\\.ts$',
//   transform: {
//     '^.+\\.(t|j)s$': 'ts-jest',
//   },
//   collectCoverageFrom: ['**/*.(t|j)s'],
//   coverageDirectory: '../coverage',
//   testEnvironment: 'node',
// };

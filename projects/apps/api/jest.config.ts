// eslint-disable
export default {
  displayName: 'api',
  preset: '../../../jest.preset.js',
  clearMocks: true,
  testEnvironment: 'node',
  transform: {
    '^.+\\.[tj]s$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.spec.json' }]
  },
  moduleFileExtensions: ['ts', 'js', 'html'],
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../../coverage/apps/api'
};

export function createMockService<T>(extraMockFunctions?: object): T {
  return {
    findOne: jest.fn(),
    findAll: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    archive: jest.fn(),
    restore: jest.fn(),
    remove: jest.fn(),
    ...extraMockFunctions
  } as unknown as T;
}

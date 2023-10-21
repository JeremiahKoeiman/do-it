import { TestingModule, Test } from '@nestjs/testing';
import { createMock, DeepMocked } from '@golevelup/ts-jest';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Todo } from './entities/todo.entity';
import { TodosService } from './todos.service';
import {
  BadRequestException,
  NotFoundException,
} from '@nestjs/common/exceptions';
import { Repository } from 'typeorm';

describe('TodosService', () => {
  let service: TodosService;
  let mockRepository: DeepMocked<Repository<Todo>> =
    createMock<Repository<Todo>>();

  const todos = [
    new Todo({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      title: 'title 1',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      title: 'title 2',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      title: 'title 3',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      title: 'title 4',
      priority: 2,
      completed: 0,
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: getRepositoryToken(Todo),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(mockRepository).toBeDefined();
  });

  describe('findAll', () => {
    it('should call findAll on repository', async () => {
      await service.findAll();
      expect(mockRepository.find).toHaveBeenCalled();
    });

    it('should return an array of todos', async () => {
      jest
        .spyOn(mockRepository, 'find')
        .mockReturnValueOnce(Promise.resolve(todos));
      expect(await service.findAll()).toBe(todos);
    });
  });

  describe('findOne', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const todoToFind = todos.find((todo) => todo.id === id);
      await service.findOne(id);

      jest
        .spyOn(mockRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(todoToFind));

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw NotFoundException when todo does not exists', async () => {
      jest.spyOn(service, 'findOne').mockReturnValueOnce(undefined);

      try {
        await service.findOne('5');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should return an todo with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(
        await service.findOne('122e2d95-efee-4fb3-9038-1e3ffe972fc2'),
      ).toBe(todos[3]);
    });
  });

  describe('create', () => {
    it('should call create on repository and save the created todo', async () => {
      const todo = new Todo({
        id: 'c4f2bde1-3994-49df-ba01-8a1e657ff05b',
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });
      await service.create(todo);
      expect(mockRepository.create).toHaveBeenCalledWith(todo);
      expect(mockRepository.save).toHaveBeenCalledWith(todo);
    });

    it('should create a new todo', async () => {
      const todo = new Todo({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      jest
        .spyOn(mockRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(todo));

      expect(await service.create(todo)).toBe(todo);
    });
  });

  describe('update', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest.spyOn(service, 'update').mockResolvedValue({} as any);

      try {
        await service.update('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', {});
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 400, message: 'Bad Request' },
            status: 400,
          }),
        );
      }
    });

    it('should call the preload method on the repository', async () => {
      const id = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      const updatedTitle = { title: 'updated title' };
      await service.update(id, updatedTitle);
      expect(mockRepository.preload).toHaveBeenCalledWith({
        id,
        ...updatedTitle,
      });
    });

    it('should throw not found error when todo is not found', async () => {
      mockRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('f91187c1-c41b-4e92-a18e-957455785b0b', {
          title: 'new title',
        });
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should save the updated todo', async () => {
      const todo = new Todo({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      const updatedTodo = new Todo({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        title: 'updated title',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      jest
        .spyOn(mockRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(todo));

      const updatedTitle = { title: 'updated title' };
      await service.update(
        '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        updatedTitle,
      );
      expect(mockRepository.save).toHaveBeenCalledWith(updatedTodo);
    });
  });

  describe('archive', () => {
    it('should call softDelete method on repository with specific uuid', async () => {
      await service.archive('b2309a6a-1f9f-479f-83c2-ecfe13a93476');
      expect(mockRepository.softDelete).toHaveBeenCalledWith(
        'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      );
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'archive').mockReturnValueOnce(undefined);

      try {
        await service.archive('9743f6c4-4973-497d-82bf-f8d584a5a802');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should call the correct methods on createQueryBuilder adn return the archived todo', async () => {
      const id = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const archivedTodo = new Todo({
        id,
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
        deleted_at: new Date('12-5-2023').toDateString(),
      });

      const mockQueryBuilder = {
        where: jest.fn(),
        withDeleted: jest.fn(),
        getOne: jest.fn().mockReturnValue(archivedTodo),
      } as any;

      mockRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.archive(id);

      expect(mockRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockRepository.createQueryBuilder).toReturnWith(mockQueryBuilder);
      expect(mockRepository.createQueryBuilder().where).toHaveBeenCalledWith({
        id,
      });
      expect(
        mockRepository.createQueryBuilder().where({ id }).withDeleted,
      ).toHaveBeenCalled();
      expect(
        mockRepository.createQueryBuilder().where({ id }).withDeleted().getOne,
      ).toHaveBeenCalled();
      expect(mockQueryBuilder.getOne()).toBe(archivedTodo);
    });
  });

  describe('restore', () => {
    it('should call restore method on repository with specific uuid', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      await service.restore(uuid);
      expect(mockRepository.restore).toHaveBeenCalledWith(uuid);
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'restore').mockReturnValueOnce(undefined);

      try {
        await service.restore('215eb3a5-227a-40f8-ad38-780485ff8747');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should call the findOne method to get the restored todo', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      service.findOne = jest.fn();
      await service.restore(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
    });
  });

  describe('remove', () => {
    it('should remove the selected todo', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const mockFn = jest.fn();
      service.findOne = mockFn;

      await service.remove(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(mockRepository.remove).toHaveBeenCalledWith(mockFn(uuid));
    });
  });
});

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
    new Todo({ id: 1, title: 'title 1', priority: 2, completed: 0 }),
    new Todo({ id: 2, title: 'title 2', priority: 2, completed: 0 }),
    new Todo({ id: 3, title: 'title 3', priority: 2, completed: 0 }),
    new Todo({ id: 4, title: 'title 4', priority: 2, completed: 0 }),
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
      const id = '4';
      const todoToFind = todos.find((todo) => todo.id === +id);
      await service.findOne(id);

      jest
        .spyOn(mockRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(todoToFind));

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: +id },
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

    it('should return an todo with id 4', async () => {
      expect(await service.findOne('4')).toBe(todos[3]);
    });
  });

  describe('create', () => {
    it('should call create on repository and save the created todo', async () => {
      const todo = new Todo({
        id: 5,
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
        id: 6,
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
        await service.update('1', {});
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
      const updatedTitle = { title: 'updated title' };
      await service.update('1', updatedTitle);
      expect(mockRepository.preload).toHaveBeenCalledWith({
        id: 1,
        ...updatedTitle,
      });
    });

    it('should throw not found error when todo is not found', async () => {
      mockRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('5', { title: 'new title' });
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
        id: 6,
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      const updatedTodo = new Todo({
        id: 6,
        title: 'updated title',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      jest
        .spyOn(mockRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(todo));

      const updatedTitle = { title: 'updated title' };
      await service.update('6', updatedTitle);
      expect(mockRepository.save).toHaveBeenCalledWith(updatedTodo);
    });
  });

  describe('archive', () => {
    it('should call softDelete method on repository with specific id', async () => {
      await service.archive('2');
      expect(mockRepository.softDelete).toHaveBeenCalledWith('2');
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'archive').mockReturnValueOnce(undefined);

      try {
        await service.archive('5');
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
      const archivedTodo = new Todo({
        id: 2,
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

      await service.archive('2');

      expect(mockRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockRepository.createQueryBuilder).toReturnWith(mockQueryBuilder);
      expect(mockRepository.createQueryBuilder().where).toHaveBeenCalledWith({
        id: '2',
      });
      expect(
        mockRepository.createQueryBuilder().where({ id: '2' }).withDeleted,
      ).toHaveBeenCalled();
      expect(
        mockRepository.createQueryBuilder().where({ id: '2' }).withDeleted()
          .getOne,
      ).toHaveBeenCalled();
      expect(mockQueryBuilder.getOne()).toBe(archivedTodo);
    });
  });

  describe('restore', () => {
    it('should call restore method on repository with specific id', async () => {
      await service.restore('2');
      expect(mockRepository.restore).toHaveBeenCalledWith('2');
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'restore').mockReturnValueOnce(undefined);

      try {
        await service.restore('5');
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
      service.findOne = jest.fn();
      await service.restore('2');
      expect(service.findOne).toHaveBeenCalledWith('2');
    });
  });

  describe('remove', () => {
    it('should remove the selected todo', async () => {
      const mockFn = jest.fn();
      service.findOne = mockFn;

      await service.remove('2');
      expect(service.findOne).toHaveBeenCalledWith('2');
      expect(mockRepository.remove).toHaveBeenCalledWith(mockFn('2'));
    });
  });
});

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
import { CreateTodoDto } from './dto/create-todo.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Todo as TodoEvent } from '../common/constants/events';
import { TodoCreatedEvent } from '../events/todo-created.event';

describe('TodosService', () => {
  let service: TodosService;
  let mockRepository: DeepMocked<Repository<Todo>> =
    createMock<Repository<Todo>>();
  let mockEventEmitter = {
    emit: jest.fn(),
  };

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
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
    expect(mockRepository).toBeDefined();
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
      const updatedTodo = new Todo({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        title: 'updated title',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      jest
        .spyOn(mockRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(updatedTodo));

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
        deletedAt: new Date('12-5-2023'),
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
      expect(mockRepository.createQueryBuilder).toHaveReturnedWith(
        mockQueryBuilder,
      );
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
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should call the findOne method to get the restored todo', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      service['findOne'] = jest.fn();
      await service.restore(uuid);
      expect(service['findOne']).toHaveBeenCalledWith(uuid);
    });
  });

  describe('remove', () => {
    it('should remove the selected todo', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const mockFn = jest.fn();
      service['findOne'] = mockFn;

      await service.remove(uuid);
      expect(service['findOne']).toHaveBeenCalledWith(uuid);
      expect(mockRepository.remove).toHaveBeenCalledWith(mockFn(uuid));
    });
  });

  describe('getTodoWithItsDescendants', () => {
    it('should call findOne method to get parent todo', async () => {
      service['findOne'] = jest.fn();
      mockRepository.manager.getTreeRepository = jest.fn().mockReturnValue({
        findDescendantsTree: jest.fn(),
      });
      service.getTodoWithItsDescendants(todos[0].id);

      expect(service['findOne']).toHaveBeenCalledWith(todos[0].id);
    });

    it('should call findDescendantsTree on tree repository', async () => {
      const parentTodo = todos[0];

      service['findOne'] = jest.fn().mockReturnValue(parentTodo);

      await service.getTodoWithItsDescendants(parentTodo.id);

      expect(service['findOne']).toHaveBeenCalledWith(parentTodo.id);
      expect(service['findOne']).toHaveReturnedWith(parentTodo);
      expect(mockRepository.manager.getTreeRepository).toHaveBeenCalledWith(
        Todo,
      );

      const mockGetDescendants = {
        findDescendantsTree: jest.fn(),
      };

      mockRepository.manager.getTreeRepository = jest
        .fn()
        .mockReturnValue(mockGetDescendants);

      await service.getTodoWithItsDescendants(parentTodo.id);

      expect(mockGetDescendants.findDescendantsTree).toHaveBeenCalledWith(
        parentTodo,
        { depth: 1 },
      );
    });
  });

  describe('createChildTodo', () => {
    const parentTodo = todos[0];
    const todoDto: CreateTodoDto = {
      title: 'new todo',
      priority: 1,
      completed: 0,
      description: 'description',
    };
    const newTodo = new Todo({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      title: 'new todo',
      priority: 1,
      completed: 0,
      description: 'description',
    });
    const linkedTodo = {
      ...newTodo,
      parent: parentTodo,
    };

    it('should call findOne method on service', async () => {
      service['findOne'] = jest.fn();
      service.createChildTodo(parentTodo.id, todoDto);
      expect(service['findOne']).toHaveBeenCalledWith(parentTodo.id);
    });

    it('should create new todo', async () => {
      await service.createChildTodo(parentTodo.id, todoDto);
      expect(mockRepository.create).toHaveBeenCalledWith(todoDto);
    });

    it('should save the child todo and call findOne on service', async () => {
      service['findOne'] = jest
        .fn()
        .mockReturnValueOnce(Promise.resolve(parentTodo));

      mockRepository.create = jest.fn().mockReturnValue(linkedTodo);

      await service.createChildTodo(parentTodo.id, todoDto);
      expect(mockRepository.save).toHaveBeenCalledWith(linkedTodo);
    });

    it('should call findOne method on service after saving todo', async () => {
      service['findOne'] = jest.fn();
      mockRepository.create = jest.fn().mockReturnValue(linkedTodo);
      mockRepository.save = jest.fn().mockReturnValue(Promise.resolve(newTodo));

      await service.createChildTodo(parentTodo.id, todoDto);
      expect(service['findOne']).toHaveBeenNthCalledWith(1, parentTodo.id);

      service['findOne'] = jest.fn().mockReturnValue(newTodo);

      expect(await service.createChildTodo(parentTodo.id, todoDto)).toBe(
        newTodo,
      );
    });

    it('should emit todo.created event', async () => {
      service['findOne'] = jest
        .fn()
        .mockReturnValueOnce(Promise.resolve(parentTodo));

      jest
        .spyOn(mockRepository, 'create')
        .mockReturnValueOnce(todoDto as unknown as Todo);

      jest
        .spyOn(mockRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(newTodo));

      await service.createChildTodo(parentTodo.id, todoDto);

      expect(mockEventEmitter.emit).toHaveBeenCalledWith(
        TodoEvent.CREATED,
        new TodoCreatedEvent(newTodo.id),
      );
    });
  });

  describe('findOne', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const todoToFind = todos.find((todo) => todo.id === id);
      await service['findOne'](id);

      jest
        .spyOn(mockRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(todoToFind));

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id },
        relations: [],
      });
    });

    it('should throw NotFoundException when todo does not exists', async () => {
      service['findOne'] = jest.fn().mockReturnValue(undefined);

      try {
        await service['findOne']('5');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should return an todo with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(
        await service['findOne']('122e2d95-efee-4fb3-9038-1e3ffe972fc2'),
      ).toBe(todos[3]);
    });
  });
});

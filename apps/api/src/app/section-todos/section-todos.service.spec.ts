import { Test, TestingModule } from '@nestjs/testing';
import { SectionTodosService } from './section-todos.service';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { Section } from '../section/entities/section.entity';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Todo } from '../todos/entities/todo.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CreateTodoDto } from '../todos/dto/create-todo.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Todo as TodoEvent } from '../common/constants/events';
import { TodoCreatedEvent } from '../events/todo-created.event';

describe('SectionTodosService', () => {
  let service: SectionTodosService;
  let mockSectionRepository: DeepMocked<Repository<Section>> =
    createMock<Repository<Section>>();
  let mockTodoRepository: DeepMocked<Repository<Todo>> =
    createMock<Repository<Todo>>();
  let mockEventEmitter = {
    emit: jest.fn(),
  };

  const section = new Section({
    id: '49db1a63-09ba-41df-a65b-9649516dd44d',
    name: 'In progress',
  });

  const sectionWithoutTodos = new Section({
    id: '0df7b8f5-8856-4d74-b552-63eeb5865975',
    name: 'Done',
  });

  const todos = [
    new Todo({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      title: 'title 1',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      title: 'title 2',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      title: 'title 3',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      title: 'title 4',
      priority: 2,
      completed: 0,
      section,
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SectionTodosService,
        {
          provide: getRepositoryToken(Section),
          useValue: mockSectionRepository,
        },
        {
          provide: getRepositoryToken(Todo),
          useValue: mockTodoRepository,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<SectionTodosService>(SectionTodosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSectionTodos', () => {
    it('should call findOne method on section repository', async () => {
      await service.getSectionTodos(section.id);

      jest
        .spyOn(mockSectionRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(section));

      expect(mockSectionRepository.findOne).toHaveBeenCalledWith({
        where: { id: section.id },
      });
    });

    it('should throw NotFoundException when section does not exists', async () => {
      jest.spyOn(service, 'getSectionTodos').mockReturnValueOnce(undefined);

      try {
        await service.getSectionTodos('5');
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

    it('should call find method on todoRepository when getting all the todos for a section', async () => {
      jest
        .spyOn(mockSectionRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(section));

      await service.getSectionTodos(section.id);

      expect(mockTodoRepository.find).toHaveBeenCalledWith({
        where: { section: { id: section.id } },
      });
    });

    it('should return an array of todos when a section has todos', async () => {
      jest
        .spyOn(mockTodoRepository, 'find')
        .mockReturnValueOnce(Promise.resolve(todos));

      expect(await service.getSectionTodos(section.id)).toBe(todos);
    });

    it('should return an EMPTY array when a section has no todos', async () => {
      jest
        .spyOn(mockTodoRepository, 'find')
        .mockReturnValueOnce(Promise.resolve([]));

      expect(
        await service.getSectionTodos(sectionWithoutTodos.id),
      ).toStrictEqual([]);
    });
  });

  describe('createTodo', () => {
    const todoDto: CreateTodoDto = {
      title: 'title 3',
      priority: 2,
      completed: 0,
    };

    it('should throw BadRequestException when request body is empty', async () => {
      jest.spyOn(service, 'createTodo').mockResolvedValue({} as any);

      try {
        await service.createTodo(section.id, {} as CreateTodoDto);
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

    it('should call findOne method on section repository', async () => {
      await service.createTodo(section.id, todoDto);

      jest
        .spyOn(mockSectionRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(section));

      expect(mockSectionRepository.findOne).toHaveBeenCalledWith({
        where: { id: section.id },
      });
    });

    it('should throw NotFoundException when section does not exists', async () => {
      jest.spyOn(service, 'createTodo').mockReturnValueOnce(undefined);

      try {
        await service.createTodo('5', todoDto);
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

    it('should call create method on todo repository', async () => {
      await service.createTodo(section.id, todoDto);
      expect(mockTodoRepository.create).toHaveBeenCalledWith({
        ...todoDto,
        section,
      });
    });

    it('should call save method on todo repository', async () => {
      const createdTodo: Todo = new Todo({
        id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
        title: 'title 3',
        priority: 2,
        completed: 0,
        section,
      });

      jest.spyOn(mockTodoRepository, 'create').mockReturnValueOnce(createdTodo);

      await service.createTodo(section.id, todoDto);
      expect(mockTodoRepository.save).toHaveBeenCalledWith(createdTodo);
    });

    it('should create a new todo in a section', async () => {
      const todoDto: CreateTodoDto = {
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      };

      const todo = new Todo({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      jest
        .spyOn(mockTodoRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(todo));

      expect(await service.createTodo(section.id, todoDto)).toBe(todo);
    });

    it('should emit todo.created event', async () => {
      const todoDto: CreateTodoDto = {
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      };

      const todo = new Todo({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        title: 'title 5',
        description: 'Description',
        priority: 2,
        completed: 0,
      });

      const createdTodo = {
        ...todo,
        section,
      } as unknown as Todo;

      jest
        .spyOn(mockSectionRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(section));

      jest.spyOn(mockTodoRepository, 'create').mockReturnValueOnce(createdTodo);

      jest
        .spyOn(mockTodoRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(todo));

      await service.createTodo(section.id, todoDto);

      expect(mockEventEmitter.emit).toHaveBeenCalledWith(
        TodoEvent.CREATED,
        new TodoCreatedEvent(todo.id),
      );
    });
  });
});

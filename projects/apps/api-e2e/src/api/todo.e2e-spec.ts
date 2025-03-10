import {
  BadRequestException,
  HttpStatus,
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Todo } from '../src/todos/entities/todo.entity';
import { TodosModule } from '../src/todos/todos.module';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { Repository } from 'typeorm';
import * as request from 'supertest';
import { CreateTodoDto } from '../src/todos/dto/create-todo.dto';
import { UpdateTodoDto } from '../src/todos/dto/update-todo.dto';
import { NIL as NIL_UUID } from 'uuid';
import { getManager } from 'typeorm';

describe('TodoController (e2e)', () => {
  let app: INestApplication;
  let repository: Repository<Todo>;
  let moduleFixture: TestingModule;
  let server: any;

  const todos = [
    new Todo({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      title: 'title 1',
      description: 'description 1',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      title: 'title 2',
      description: 'description 2',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      title: 'title 3',
      description: 'description 3',
      priority: 2,
      completed: 0,
    }),
    new Todo({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      title: 'title 4',
      description: 'description 4',
      priority: 2,
      completed: 0,
    }),
  ];

  const childTodos = [
    new Todo({
      id: 'b14f4477-aafe-4295-bdf5-b6efe27a016b',
      title: 'child title 1',
      description: 'child description 1',
      priority: 2,
      completed: 0,
      parent: todos[0],
    }),
    new Todo({
      id: '21e4569c-4b5c-4239-a29c-eb8c6ccc1f72',
      title: 'child title 2',
      description: 'child description 2',
      priority: 2,
      completed: 0,
      parent: todos[0],
    }),
  ];

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: () => testDataSourceOptions,
        }),
        TodosModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        disableErrorMessages: false,
      }),
    );
    await app.init();

    repository = moduleFixture.get<Repository<Todo>>(getRepositoryToken(Todo));
  });

  beforeEach(async () => {
    server = app.getHttpServer();
    await repository.save(todos);
    await repository.save(childTodos);
  });

  afterEach(async () => {
    await repository.createQueryBuilder().delete().from(Todo).execute();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/todos/:id (PATCH update)', () => {
    it('should update todo with uuid', async () => {
      const uuid = 'e517cb3b-a825-427c-a2b2-4d9dc813f556';
      const requestBody: UpdateTodoDto = {
        title: 'This is the updated title of the todo',
      };

      const todo = todos.find((todo: Todo) => todo.id === uuid);

      const updatedTodo = {
        id: todo.id,
        title: requestBody.title,
        description: todo.description,
        completed: todo.completed,
        priority: todo.priority,
      } as unknown as UpdateTodoDto;

      await request(server)
        .patch(`/todos/${uuid}`)
        .send(requestBody)
        .expect((response: request.Response) => {
          const { body } = response;
          const responseData = {
            id: body.id,
            title: body.title,
            completed: body.completed,
            priority: body.priority,
            description: body.description,
          } as unknown as Todo;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(updatedTodo).toMatchObject(responseData);
        });
    });

    it("should throw NotFoundException when todo with id isn't found", async () => {
      const requestBody: UpdateTodoDto = {
        title: "This todo doesn't exists",
      };

      await request(server)
        .patch(`/todos/${NIL_UUID}`)
        .send(requestBody)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });

    it('should throw BadRequestException when request payload is an empty object', async () => {
      await request(server)
        .patch('/todos/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .send({} as UpdateTodoDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toStrictEqual(
            new BadRequestException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/archive (PATCH archive)', () => {
    it('should archive todo with uuid of first todo', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server)
        .patch(`/todos/${uuid}/archive`)
        .expect((response: request.Response) => {
          const { id, deletedAt } = response.body;
          const regex = new RegExp(/^[0-9]{4}-[0-9]{2}-[0-9]{2}/);

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(id).toBe(uuid);
          expect(deletedAt).not.toBe(null);
          expect(typeof deletedAt).toBe('string');
          expect(regex.test(deletedAt)).toBe(true);
        });
    });

    it('should throw NotFoundException when a todo is not found', async () => {
      await request(server)
        .patch(`/todos/${NIL_UUID}/archive`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/restore (PATCH restore)', () => {
    it('should restore todo with uuid', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server).patch(`/todos/${uuid}/archive`);

      await request(server)
        .patch(`/todos/${uuid}/restore`)
        .expect((response: request.Response) => {
          const { id, deletedAt } = response.body;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(id).toBe(uuid);
          expect(deletedAt).toBe(null);
        });
    });

    it('should throw NotFoundException when a todo is not found', async () => {
      await request(server)
        .patch(`/todos/${NIL_UUID}/restore`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id (DELETE)', () => {
    it('should delete todo with uuid', async () => {
      await request(server)
        .delete('/todos/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(undefined);
          expect(response.body.title).toBe(todos[0].title);
        });
    });

    it('should throw NotFoundException when a todo is not found', async () => {
      await request(server)
        .delete(`/todos/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/subtasks (GET)', () => {
    it('should get parent todo with its children', async () => {
      await request(server)
        .get(`/todos/${todos[0].id}/subtasks`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(todos[0].id);
          expect(response.body.children.length).toBe(childTodos.length);
        });
    });

    it('should return empty array when parent todo has no children', async () => {
      await request(server)
        .get(`/todos/${todos[1].id}/subtasks`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(todos[1].id);
          expect(response.body.children).toStrictEqual([]);
        });
    });

    it('should throw NotFoundException when a parent todo is not found', async () => {
      await request(server)
        .get(`/todos/${NIL_UUID}/subtasks`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/subtasks (POST)', () => {
    const newChildTodo: CreateTodoDto = {
      title: 'new child todo',
      description: 'new child description',
      priority: 2,
      completed: 0,
    };

    it('should create a new subtask for a specific parent todo', async () => {
      await request(server)
        .post(`/todos/${todos[0].id}/subtasks`)
        .send(newChildTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toMatchObject(newChildTodo);
        });

      await request(server)
        .get(`/todos/${todos[0].id}/subtasks`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.children.length).toBe(childTodos.length + 1);
        });
    });

    it('should throw NotFoundException when a parent todo is not found', async () => {
      await request(server)
        .post(`/todos/${NIL_UUID}/subtasks`)
        .send(newChildTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });
});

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
  });

  afterEach(async () => {
    await repository.clear();
  });

  describe('/todos (GET)', () => {
    it('should return with 200 status code and 4 body items', async () => {
      await request(server)
        .get('/todos')
        .expect((response: request.Response) => {
          const bodyData = response.body.map((item: Todo) => ({
            id: item.id,
            title: item.title,
            description: item.description,
            priority: item.priority,
            completed: item.completed,
          }));

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });

    it('should return with 404 status code if there are no todos', async () => {
      await repository.clear();
      await request(server)
        .get('/todos')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toStrictEqual([]);
        });
    });
  });

  describe('/todos/:id (GET)', () => {
    it('should find the todo with uuid', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server)
        .get(`/todos/${uuid}`)
        .expect((response: request.Response) => {
          const bodyData = {
            id: response.body.id,
            title: response.body.title,
            description: response.body.description,
            priority: response.body.priority,
            completed: response.body.completed,
          };

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toEqual(expect.objectContaining({ id: uuid }));
          expect(todos[0]).toMatchObject(bodyData);
        });
    });

    it('should throw NotFoundException when todo does not exists', async () => {
      await request(server)
        .get('/todos/100')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos (POST)', () => {
    it('should create new todo', async () => {
      const newTodo: CreateTodoDto = {
        title: 'new todo',
        priority: 1,
        completed: 0,
        description: 'This is a newly created todo',
      };

      await request(server)
        .post('/todos')
        .send(newTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toEqual(expect.objectContaining(newTodo));
        });

      await request(server)
        .get('/todos')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length + 1);
        });
    });

    it('should throw BadRequestException when invalid property is passed to request', async () => {
      const invalidTodo = {
        title: 'new todo',
        priority: 1,
        completed: 0,
        description: 'This is a newly created todo',
        yeet: "This is an invalid property that doesn't exists on dto",
      } as unknown as CreateTodoDto;

      const errorMsg = {
        statusCode: 400,
        message: ['property yeet should not exist'],
        error: 'Bad Request',
      };

      await request(server)
        .post('/todos')
        .send(invalidTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/todos')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });

    it('should throw BadRequestException when wrong type is used for a property', async () => {
      const invalidTodo = {
        title: 12,
        priority: 1,
        completed: 0,
        description: 'This is a newly created todo',
      } as unknown as CreateTodoDto;

      const errorMsg = {
        statusCode: 400,
        message: ['title must be a string'],
        error: 'Bad Request',
      };

      await request(server)
        .post('/todos')
        .send(invalidTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/todos')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });
  });

  describe('/todos/:id (PUT update)', () => {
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
        .put(`/todos/${uuid}`)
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
        .put('/todos/30')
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
        .put('/todos/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .send({} as UpdateTodoDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toStrictEqual(
            new BadRequestException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/archive (PUT archive)', () => {
    it('should archive todo with uuid of first todo', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server)
        .put(`/todos/${uuid}/archive`)
        .expect((response: request.Response) => {
          const { id, deleted_at } = response.body;
          const regex = new RegExp(/^[0-9]{4}-[0-9]{2}-[0-9]{2}/);

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(id).toBe(uuid);
          expect(deleted_at).not.toBe(null);
          expect(typeof deleted_at).toBe('string');
          expect(regex.test(deleted_at)).toBe(true);
        });
    });

    it('should throw NotFoundException when a todo is not found', async () => {
      await request(server)
        .put('/todos/100/archive')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/todos/:id/restore (PUT restore)', () => {
    it('should restore todo with uuid', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server).put(`/todos/${uuid}/archive`);

      await request(server)
        .put(`/todos/${uuid}/restore`)
        .expect((response: request.Response) => {
          const { id, deleted_at } = response.body;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(id).toBe(uuid);
          expect(deleted_at).toBe(null);
        });
    });

    it('should throw NotFoundException when a todo is not found', async () => {
      await request(server)
        .put('/todos/100/restore')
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
        .delete('/todos/100')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  afterAll(async () => {
    await app.close();
  });
});

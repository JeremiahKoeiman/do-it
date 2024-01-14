import {
  HttpStatus,
  INestApplication,
  NotFoundException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { Repository } from 'typeorm';
import * as request from 'supertest';
import { Section } from '../src/section/entities/section.entity';
import { Todo } from '../src/todos/entities/todo.entity';
import { SectionTodosModule } from '../src/section-todos/section-todos.module';
import { CreateTodoDto } from '../src/todos/dto/create-todo.dto';
import { NIL as NIL_UUID } from 'uuid';

describe('SectionTodosController (e2e)', () => {
  let app: INestApplication;
  let sectionRepository: Repository<Section>;
  let todoRepository: Repository<Todo>;
  let moduleFixture: TestingModule;
  let server: any;

  const deleteSection = async () => {
    await sectionRepository
      .createQueryBuilder()
      .delete()
      .from(Section)
      .execute();
  };

  const deleteTodos = async () => {
    await todoRepository.createQueryBuilder().delete().from(Todo).execute();
  };

  const uuid = '1b95b9ff-df09-44b6-9e9f-1290cebb9688';

  const section = new Section({
    id: uuid,
    name: 'section 1',
  });

  const todos = [
    new Todo({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      title: 'title 1',
      description: 'description 1',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      title: 'title 2',
      description: 'description 2',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      title: 'title 3',
      description: 'description 3',
      priority: 2,
      completed: 0,
      section,
    }),
    new Todo({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      title: 'title 4',
      description: 'description 4',
      priority: 2,
      completed: 0,
      section,
    }),
  ];

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: () => testDataSourceOptions,
        }),
        SectionTodosModule,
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

    sectionRepository = moduleFixture.get<Repository<Section>>(
      getRepositoryToken(Section),
    );

    todoRepository = moduleFixture.get<Repository<Todo>>(
      getRepositoryToken(Todo),
    );
  });

  beforeEach(async () => {
    server = app.getHttpServer();
    await sectionRepository.save(section);
    await todoRepository.save(todos);
  });

  afterEach(async () => {
    await deleteTodos();
    await deleteSection();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/sections/:sectionId/todos (GET)', () => {
    it('should throw NotFoundException when a section does not exists', async () => {
      await request(server)
        .get(`/sections/${NIL_UUID}/todos`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });

    it('should return with 200 status code and the todos of section with uuid', async () => {
      await request(server)
        .get(`/sections/${uuid}/todos`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });

    it('should return with 404 status code if there are no todos in a section', async () => {
      await deleteTodos();
      await request(server)
        .get(`/sections/${uuid}/todos`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toStrictEqual([]);
        });
    });
  });

  describe('/:sectionIn/todos (POST)', () => {
    it('should create new todo for a section', async () => {
      const newTodo: CreateTodoDto = {
        title: 'new todo',
        priority: 1,
        completed: 0,
        description: 'This is a newly created todo',
      };
      await request(server)
        .post(`/sections/${uuid}/todos`)
        .send(newTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toEqual(expect.objectContaining(newTodo));
        });
      await request(server)
        .get(`/sections/${uuid}/todos`)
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
        .post(`/sections/${uuid}/todos`)
        .send(invalidTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });
      await request(server)
        .get(`/sections/${uuid}/todos`)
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
        .post(`/sections/${uuid}/todos`)
        .send(invalidTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });
      await request(server)
        .get(`/sections/${uuid}/todos`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });

    it('should throw BadRequestException when empty object is passed to request', async () => {
      const invalidTodo = {} as CreateTodoDto;
      const errorMsg = {
        statusCode: 400,
        message: [
          'title must be a string',
          'priority must not be greater than 4',
          'priority must not be less than 1',
          'priority must be an integer number',
          'completed must not be greater than 1',
          'completed must not be less than 0',
          'completed must be an integer number',
        ],
        error: 'Bad Request',
      };
      await request(server)
        .post(`/sections/${uuid}/todos`)
        .send(invalidTodo)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });
      await request(server)
        .get(`/sections/${uuid}/todos`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(todos.length);
        });
    });

    it('should throw NotFoundException when a section does not exists', async () => {
      const todoDto: CreateTodoDto = {
        title: 'new todo',
        priority: 1,
        completed: 0,
        description: 'This is a newly created todo',
      };
      await request(server)
        .post(`/sections/${NIL_UUID}/todos`)
        .send(todoDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });
});

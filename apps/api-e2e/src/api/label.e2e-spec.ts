import {
  BadRequestException,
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
import { Label } from '../src/labels/entities/label.entity';
import { LabelsModule } from '../src/labels/labels.module';
import { CreateLabelDto } from '../src/labels/dto/create-label.dto';
import { UpdateLabelDto } from '../src/labels/dto/update-label.dto';
import { NIL as NIL_UUID } from 'uuid';

describe('LabelController (e2e)', () => {
  let app: INestApplication;
  let repository: Repository<Label>;
  let moduleFixture: TestingModule;
  let server: any;

  const labels = [
    new Label({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1',
    }),
    new Label({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      name: 'title 2',
    }),
    new Label({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      name: 'title 3',
    }),
    new Label({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      name: 'title 4',
    }),
  ];

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: () => testDataSourceOptions,
        }),
        LabelsModule,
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

    repository = moduleFixture.get<Repository<Label>>(
      getRepositoryToken(Label),
    );
  });

  beforeEach(async () => {
    server = app.getHttpServer();
    await repository.save(labels);
  });

  afterEach(async () => {
    await repository.createQueryBuilder().delete().from(Label).execute();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/labels (GET)', () => {
    it('should return with 200 status code and 4 body items', async () => {
      await request(server)
        .get('/labels')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(labels.length);
        });
    });

    it('should return with 404 status code if there are no labels', async () => {
      await repository.clear();
      await request(server)
        .get('/labels')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toStrictEqual([]);
        });
    });
  });

  describe('/labels/:id (GET)', () => {
    it('should find the label with uuid', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server)
        .get(`/labels/${uuid}`)
        .expect((response: request.Response) => {
          const bodyData = {
            id: response.body.id,
            name: response.body.name,
          };

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toEqual(expect.objectContaining({ id: uuid }));
          expect(labels[0]).toMatchObject(bodyData);
        });
    });

    it('should throw NotFoundException when label does not exists', async () => {
      await request(server)
        .get(`/labels/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/labels (POST)', () => {
    it('should create new label', async () => {
      const newLabel: CreateLabelDto = {
        name: 'new label',
      };

      await request(server)
        .post('/labels')
        .send(newLabel)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toEqual(expect.objectContaining(newLabel));
        });

      await request(server)
        .get('/labels')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(labels.length + 1);
        });
    });

    it('should throw BadRequestException when invalid property is passed to request', async () => {
      const invalidLabel = {
        name: 'new label',
        yeet: "This is an invalid property that doesn't exists on dto",
      } as unknown as CreateLabelDto;

      const errorMsg = {
        statusCode: 400,
        message: ['property yeet should not exist'],
        error: 'Bad Request',
      };

      await request(server)
        .post('/labels')
        .send(invalidLabel)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/labels')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(labels.length);
        });
    });

    it('should throw BadRequestException when wrong type is used for a property', async () => {
      const invalidLabel = {
        name: 12,
      } as unknown as CreateLabelDto;

      const errorMsg = {
        statusCode: 400,
        message: [
          'name must be longer than or equal to 0 and shorter than or equal to 100 characters',
          'name must be a string',
        ],
        error: 'Bad Request',
      };

      await request(server)
        .post('/labels')
        .send(invalidLabel)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/labels')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(labels.length);
        });
    });
  });

  describe('/labels/:id (PATCH update)', () => {
    it('should update todo with uuid', async () => {
      const uuid = 'e517cb3b-a825-427c-a2b2-4d9dc813f556';
      const requestBody: UpdateLabelDto = {
        name: 'This is the updated title of the label',
      };

      const label = labels.find((label: Label) => label.id === uuid);

      const updatedLabel = {
        id: label.id,
        name: requestBody.name,
      } as unknown as UpdateLabelDto;

      await request(server)
        .patch(`/labels/${uuid}`)
        .send(requestBody)
        .expect((response: request.Response) => {
          const { body } = response;
          const responseData = {
            id: body.id,
            name: body.name,
          } as unknown as Label;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(updatedLabel).toMatchObject(responseData);
        });
    });

    it("should throw NotFoundException when label with id isn't found", async () => {
      const requestBody: UpdateLabelDto = {
        name: "This label doesn't exists",
      };

      await request(server)
        .patch(`/labels/${NIL_UUID}`)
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
        .patch('/labels/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .send({} as UpdateLabelDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toStrictEqual(
            new BadRequestException().getResponse(),
          );
        });
    });
  });

  describe('/labels/:id (DELETE)', () => {
    it('should delete label with uuid', async () => {
      await request(server)
        .delete('/labels/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(undefined);
          expect(response.body.name).toBe(labels[0].name);
        });
    });

    it('should throw NotFoundException when a label is not found', async () => {
      await request(server)
        .delete(`/labels/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });
});

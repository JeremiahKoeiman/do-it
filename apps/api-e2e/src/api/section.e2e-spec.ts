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
import { Section } from '../src/section/entities/section.entity';
import { SectionsModule } from '../src/section/sections.module';
import { UpdateSectionDto } from '../src/section/dto/update-section.dto';
import { NIL as NIL_UUID } from 'uuid';

describe('SectionController (e2e)', () => {
  let app: INestApplication;
  let sectionRepository: Repository<Section>;
  let moduleFixture: TestingModule;
  let server: any;

  const deleteAllSections = async () => {
    await sectionRepository
      .createQueryBuilder()
      .delete()
      .from(Section)
      .execute();
  };

  const sections = [
    new Section({
      id: '1b95b9ff-df09-44b6-9e9f-1290cebb9688',
      name: 'section 1',
    }),
    new Section({
      id: 'cda74c67-46b2-4057-a696-ef06d965e85d',
      name: 'section 2',
    }),
    new Section({
      id: '26a1d146-f785-41b4-b8f2-2d56b7b1b857',
      name: 'section 3',
    }),
    new Section({
      id: '68355186-7a1b-4951-815f-c6e57b8fb611',
      name: 'section 4',
    }),
  ];

  beforeAll(async () => {
    moduleFixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRootAsync({
          useFactory: () => testDataSourceOptions,
        }),
        SectionsModule,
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
  });

  beforeEach(async () => {
    server = app.getHttpServer();
    await sectionRepository.save(sections);
  });

  afterEach(async () => {
    await deleteAllSections();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/sections/:id (PATCH update)', () => {
    it('should update section with uuid', async () => {
      const uuid = '1b95b9ff-df09-44b6-9e9f-1290cebb9688';
      const requestBody: UpdateSectionDto = {
        name: 'This is the updated title of the label',
      };

      const section = sections.find((section: Section) => section.id === uuid);

      const updatedSection = {
        id: section.id,
        name: requestBody.name,
      } as unknown as UpdateSectionDto;

      await request(server)
        .patch(`/sections/${uuid}`)
        .send(requestBody)
        .expect((response: request.Response) => {
          const { body } = response;
          const responseData = {
            id: body.id,
            name: body.name,
          } as unknown as Section;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(updatedSection).toMatchObject(responseData);
        });
    });

    it("should throw NotFoundException when section with id isn't found", async () => {
      const requestBody: UpdateSectionDto = {
        name: "This label doesn't exists",
      };

      await request(server)
        .patch(`/sections/${NIL_UUID}`)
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
        .patch('/sections/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .send({} as UpdateSectionDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toStrictEqual(
            new BadRequestException().getResponse(),
          );
        });
    });
  });

  describe('/sections/:id (DELETE)', () => {
    it('should delete section with uuid', async () => {
      await request(server)
        .delete('/sections/1b95b9ff-df09-44b6-9e9f-1290cebb9688')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(undefined);
          expect(response.body.name).toBe(sections[0].name);
        });
    });

    it('should throw NotFoundException when a section is not found', async () => {
      await request(server)
        .delete(`/sections/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });
});

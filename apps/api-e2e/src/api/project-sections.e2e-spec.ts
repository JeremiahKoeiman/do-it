import { HttpStatus, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule, getRepositoryToken } from '@nestjs/typeorm';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { Repository } from 'typeorm';
import * as request from 'supertest';
import { Project } from '../src/projects/entities/project.entity';
import { Section } from '../src/section/entities/section.entity';
import { CreateSectionDto } from '../src/section/dto/create-section.dto';
import { ProjectSectionsModule } from '../src/project-sections/project-sections.module';

describe('ProjectSectionsController (e2e)', () => {
  let app: INestApplication;
  let projectRepository: Repository<Project>;
  let moduleFixture: TestingModule;
  let server: any;

  const deleteAllProjects = async () => {
    await projectRepository
      .createQueryBuilder()
      .delete()
      .from(Project)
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

  const projects = [
    new Project({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1',
      sections: sections,
    }),
    new Project({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      name: 'title 2',
    }),
    new Project({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      name: 'title 3',
    }),
    new Project({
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
        ProjectSectionsModule,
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

    projectRepository = moduleFixture.get<Repository<Project>>(
      getRepositoryToken(Project),
    );
  });

  beforeEach(async () => {
    server = app.getHttpServer();
    await projectRepository.save(projects);
  });

  afterEach(async () => {
    await deleteAllProjects();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/projects/:projectId/sections (POST)', () => {
    it('should create new section for project', async () => {
      const newSection: CreateSectionDto = {
        name: 'new label',
      };

      await request(server)
        .post(`/projects/${projects[0].id}/sections`)
        .send(newSection)
        .expect((response: request.Response) => {
          const result = {
            name: newSection.name,
            id: response.body.id,
          };
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toMatchObject(result);
        });
    });

    it('should throw BadRequestException when invalid property is passed to request', async () => {
      const invalidSection = {
        name: 'new section',
        yeet: "This is an invalid property that doesn't exists on dto",
      } as unknown as CreateSectionDto;

      const errorMsg = {
        statusCode: 400,
        message: ['property yeet should not exist'],
        error: 'Bad Request',
      };

      await request(server)
        .post(`/projects/${projects[0].id}/sections`)
        .send(invalidSection)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });
    });

    it('should throw BadRequestException when wrong type is used for a property', async () => {
      const invalidSection = {
        name: 12,
      } as unknown as CreateSectionDto;

      const errorMsg = {
        statusCode: 400,
        message: [
          'name must be longer than or equal to 0 and shorter than or equal to 100 characters',
          'name must be a string',
        ],
        error: 'Bad Request',
      };

      await request(server)
        .post(`/projects/${projects[0].id}/sections`)
        .send(invalidSection)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });
    });
  });

  describe('/projects/:projectId/sections (GET)', () => {
    it('should find the sections for project with uuid', async () => {
      const uuid = projects[0].id;
      await request(server)
        .get(`/projects/${uuid}/sections`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.sections.length).toBe(0);
        });
    });

    it('should have an empty array when project does not have any sections', async () => {
      await request(server)
        .get(`/projects/${projects[1].id}/sections`)
        .expect((response: request.Response) => {
          const body = {
            ...projects[1],
            sections: [],
            createdAt: new Date(projects[1].createdAt).toJSON(),
            updatedAt: new Date(projects[1].updatedAt).toJSON(),
          };
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toMatchObject(body);
        });
    });
  });
});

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
import { ProjectsModule } from '../src/projects/projects.module';
import { CreateProjectDto } from '../src/projects/dto/create-project.dto';
import { UpdateProjectDto } from '../src/projects/dto/update-project.dto';
import { Project } from '../src/projects/entities/project.entity';
import { Section } from '../src/section/entities/section.entity';
import { CreateSectionDto } from '../src/section/dto/create-section.dto';
import { NIL as NIL_UUID } from 'uuid';

describe('ProjectController (e2e)', () => {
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
        ProjectsModule,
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

  describe('/projects (GET)', () => {
    it('should return with 200 status code and 4 body items', async () => {
      await request(server)
        .get('/projects')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(projects.length);
        });
    });

    it('should return with 404 status code if there are no projects', async () => {
      await deleteAllProjects();
      await request(server)
        .get('/projects')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toStrictEqual([]);
        });
    });
  });

  describe('/projects/:id (GET)', () => {
    it('should find the project with uuid', async () => {
      const uuid = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      await request(server)
        .get(`/projects/${uuid}`)
        .expect((response: request.Response) => {
          const bodyData = {
            id: response.body.id,
            name: response.body.name,
          };

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body).toEqual(expect.objectContaining({ id: uuid }));
          expect(projects[0]).toMatchObject(bodyData);
        });
    });

    it('should throw NotFoundException when project does not exists', async () => {
      await request(server)
        .get(`/projects/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
  });

  describe('/projects (POST)', () => {
    it('should create new project', async () => {
      const newProject: CreateProjectDto = {
        name: 'new label',
      };

      await request(server)
        .post('/projects')
        .send(newProject)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.CREATED);
          expect(response.body).toEqual(expect.objectContaining(newProject));
        });

      await request(server)
        .get('/projects')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(projects.length + 1);
        });
    });

    it('should throw BadRequestException when invalid property is passed to request', async () => {
      const invalidProject = {
        name: 'new label',
        yeet: "This is an invalid property that doesn't exists on dto",
      } as unknown as CreateProjectDto;

      const errorMsg = {
        statusCode: 400,
        message: ['property yeet should not exist'],
        error: 'Bad Request',
      };

      await request(server)
        .post('/projects')
        .send(invalidProject)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/projects')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(projects.length);
        });
    });

    it('should throw BadRequestException when wrong type is used for a property', async () => {
      const invalidProject = {
        name: 12,
      } as unknown as CreateProjectDto;

      const errorMsg = {
        statusCode: 400,
        message: [
          'name must be longer than or equal to 0 and shorter than or equal to 100 characters',
          'name must be a string',
        ],
        error: 'Bad Request',
      };

      await request(server)
        .post('/projects')
        .send(invalidProject)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toMatchObject(errorMsg);
        });

      await request(server)
        .get('/projects')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.length).toBe(projects.length);
        });
    });
  });

  describe('/projects/:id (PATCH update)', () => {
    it('should update project with uuid', async () => {
      const uuid = 'e517cb3b-a825-427c-a2b2-4d9dc813f556';
      const requestBody: UpdateProjectDto = {
        name: 'This is the updated title of the label',
      };

      const project = projects.find((project: Project) => project.id === uuid);

      const updatedProject = {
        id: project.id,
        name: requestBody.name,
      } as unknown as UpdateProjectDto;

      await request(server)
        .patch(`/projects/${uuid}`)
        .send(requestBody)
        .expect((response: request.Response) => {
          const { body } = response;
          const responseData = {
            id: body.id,
            name: body.name,
          } as unknown as Project;

          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(updatedProject).toMatchObject(responseData);
        });
    });

    it("should throw NotFoundException when project with id isn't found", async () => {
      const requestBody: UpdateProjectDto = {
        name: "This label doesn't exists",
      };

      await request(server)
        .patch(`/projects/${NIL_UUID}`)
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
        .patch('/projects/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .send({} as UpdateProjectDto)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.BAD_REQUEST);
          expect(response.body).toStrictEqual(
            new BadRequestException().getResponse(),
          );
        });
    });
  });

  describe('/projects/:id (DELETE)', () => {
    it('should delete project with uuid', async () => {
      await request(server)
        .delete('/projects/7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae')
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.OK);
          expect(response.body.id).toBe(undefined);
          expect(response.body.name).toBe(projects[0].name);
        });
    });

    it('should throw NotFoundException when a project is not found', async () => {
      await request(server)
        .delete(`/projects/${NIL_UUID}`)
        .expect((response: request.Response) => {
          expect(response.statusCode).toBe(HttpStatus.NOT_FOUND);
          expect(response.body).toStrictEqual(
            new NotFoundException().getResponse(),
          );
        });
    });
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
            project: {
              id: projects[0].id,
              name: projects[0].name,
              createdAt: new Date(projects[0].createdAt).toJSON(),
              updatedAt: new Date(projects[0].updatedAt).toJSON(),
              deletedAt: null,
            },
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

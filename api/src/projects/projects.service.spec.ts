import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { Project } from './entities/project.entity';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Section } from '../section/entities/section.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';

describe('ProjectsService', () => {
  let service: ProjectsService;
  let mockProjectRepository: DeepMocked<Repository<Project>> =
    createMock<Repository<Project>>();
  let mockSectionRepository: DeepMocked<Repository<Section>> =
    createMock<Repository<Section>>();

  const projects = [
    new Project({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1',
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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        {
          provide: getRepositoryToken(Project),
          useValue: mockProjectRepository,
        },
        {
          provide: getRepositoryToken(Section),
          useValue: mockSectionRepository,
        },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should call findAll on repository', async () => {
      await service.findAll();
      expect(mockProjectRepository.find).toHaveBeenCalled();
    });

    it('should return an array of projects', async () => {
      jest
        .spyOn(mockProjectRepository, 'find')
        .mockReturnValueOnce(Promise.resolve(projects));
      expect(await service.findAll()).toBe(projects);
    });
  });

  describe('findOne', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const projectToFind = projects.find((projects) => projects.id === id);
      await service.findOne(id);

      jest
        .spyOn(mockProjectRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(projectToFind));

      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw NotFoundException when project does not exists', async () => {
      jest.spyOn(service, 'findOne').mockReturnValueOnce(undefined);

      try {
        await service.findOne('5');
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

    it('should return the project with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(
        await service.findOne('122e2d95-efee-4fb3-9038-1e3ffe972fc2'),
      ).toBe(projects[3]);
    });
  });

  describe('createProject', () => {
    it('should call createProject on repository and save the created project', async () => {
      const project = new Project({
        id: 'c4f2bde1-3994-49df-ba01-8a1e657ff05b',
        name: 'title 5',
      });
      await service.createProject(project);
      expect(mockProjectRepository.create).toHaveBeenCalledWith(project);
      expect(mockProjectRepository.save).toHaveBeenCalledWith(project);
    });

    it('should create a new project', async () => {
      const project = new Project({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        name: 'title 5',
      });

      jest
        .spyOn(mockProjectRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(project));

      expect(await service.createProject(project)).toBe(project);
    });
  });

  describe('update', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest.spyOn(service, 'update').mockResolvedValue({} as any);

      try {
        await service.update('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', {});
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 400, message: 'Bad Request' },
            status: 400,
          }),
        );
      }
    });

    it('should call the preload method on the repository', async () => {
      const id = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      const updatedName = { name: 'updated title' };
      await service.update(id, updatedName);
      expect(mockProjectRepository.preload).toHaveBeenCalledWith({
        id,
        ...updatedName,
      });
    });

    it('should throw not found error when project is not found', async () => {
      mockProjectRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('f91187c1-c41b-4e92-a18e-957455785b0b', {
          name: 'new title',
        });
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

    it('should save the updated project', async () => {
      const updatedProject = new Project({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        name: 'updated title',
      });

      jest
        .spyOn(mockProjectRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(updatedProject));

      const updatedName = { name: 'updated title' };
      await service.update('3a93a7f6-799c-4c43-a836-89c5c7d33fef', updatedName);
      expect(mockProjectRepository.save).toHaveBeenCalledWith(updatedProject);
    });
  });

  describe('archive', () => {
    it('should call softDelete method on repository with specific uuid', async () => {
      await service.archive('b2309a6a-1f9f-479f-83c2-ecfe13a93476');
      expect(mockProjectRepository.softDelete).toHaveBeenCalledWith({
        id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      });
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'archive').mockReturnValueOnce(undefined);

      try {
        await service.archive('9743f6c4-4973-497d-82bf-f8d584a5a802');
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

    it('should call the correct methods on createQueryBuilder adn return the archived todo', async () => {
      const id = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const archivedProject = new Project({
        id,
        name: 'title 5',
      });

      const mockQueryBuilder = {
        where: jest.fn(),
        withDeleted: jest.fn(),
        getOne: jest.fn().mockReturnValue(archivedProject),
      } as any;

      mockProjectRepository.createQueryBuilder = jest
        .fn()
        .mockReturnValue(mockQueryBuilder);

      await service.archive(id);

      expect(mockProjectRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockProjectRepository.createQueryBuilder).toHaveReturnedWith(
        mockQueryBuilder,
      );
      expect(
        mockProjectRepository.createQueryBuilder().where,
      ).toHaveBeenCalledWith({
        id,
      });
      expect(
        mockProjectRepository.createQueryBuilder().where({ id }).withDeleted,
      ).toHaveBeenCalled();
      expect(
        mockProjectRepository.createQueryBuilder().where({ id }).withDeleted()
          .getOne,
      ).toHaveBeenCalled();
      expect(mockQueryBuilder.getOne()).toBe(archivedProject);
    });
  });

  describe('restore', () => {
    it('should call restore method on repository with specific uuid', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      await service.restore(uuid);
      expect(mockProjectRepository.restore).toHaveBeenCalledWith({ id: uuid });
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

    it('should call the findOne method to get the restored project', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      service.findOne = jest.fn();
      await service.restore(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
    });
  });

  describe('deleteProject', () => {
    it('should deleteProject the selected project', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const mockFn = jest.fn();
      service.findOne = mockFn;

      await service.deleteProject(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(mockProjectRepository.remove).toHaveBeenCalledWith(mockFn(uuid));
    });
  });

  describe('getSectionsFromProject', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const projectToFind = projects.find((projects) => projects.id === id);
      await service.getSectionsFromProject(id);

      jest
        .spyOn(mockProjectRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(projectToFind));

      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id },
        relations: {
          sections: true,
        },
      });
    });

    it('should throw NotFoundException when project does not exists', async () => {
      jest
        .spyOn(service, 'getSectionsFromProject')
        .mockReturnValueOnce(undefined);

      try {
        await service.getSectionsFromProject('5');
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

    it('should return the project with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(
        await service.getSectionsFromProject(
          '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
        ),
      ).toBe(projects[3]);
    });
  });

  describe('createSectionForProject', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest
        .spyOn(service, 'createSectionForProject')
        .mockResolvedValue({} as any);

      try {
        await service.createSectionForProject(
          '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
          {} as CreateSectionDto,
        );
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 400, message: 'Bad Request' },
            status: 400,
          }),
        );
      }
    });

    it('should call createSectionForProject on service and save the created section for that project', async () => {
      const section = new Section({
        id: 'c4f2bde1-3994-49df-ba01-8a1e657ff05b',
        name: 'title 5',
      });
      await service.createSectionForProject(projects[0].id, section);
      expect(mockProjectRepository.findOne).toHaveBeenCalledWith({
        where: { id: projects[0].id },
      });
      expect(mockSectionRepository.save).toHaveBeenCalledWith({
        ...section,
        project: projects[0],
      });
    });

    it('should create a new section', async () => {
      const section = new Section({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        name: 'title 5',
      });

      jest
        .spyOn(mockSectionRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(section));

      expect(
        await service.createSectionForProject(projects[0].id, section),
      ).toBe(section);
    });
  });
});

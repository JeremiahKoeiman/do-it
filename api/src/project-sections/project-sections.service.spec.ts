import { Test, TestingModule } from '@nestjs/testing';
import { ProjectSectionsService } from './project-sections.service';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';
import { Section } from '../section/entities/section.entity';

describe('ProjectSectionsService', () => {
  let service: ProjectSectionsService;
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
        ProjectSectionsService,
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

    service = module.get<ProjectSectionsService>(ProjectSectionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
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
        .spyOn(mockSectionRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(section));

      const createSection = await service.createSectionForProject(
        projects[0].id,
        section,
      );

      expect(createSection).toBe(section);
    });
  });
});

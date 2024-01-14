import { ProjectSectionsController } from './project-sections.controller';
import { ProjectSectionsService } from './project-sections.service';
import { createMockService } from '../common/util/mockService';
import { CreateSectionDto } from '../section/dto/create-section.dto';

describe('ProjectSectionsController', () => {
  let controller: ProjectSectionsController;
  const service: ProjectSectionsService =
    createMockService<ProjectSectionsService>({
      createSectionForProject: jest.fn(),
      getSectionsFromProject: jest.fn(),
    });

  beforeEach(() => {
    controller = new ProjectSectionsController(service);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call createSectionForProject method of service with project uuid and createSecrionDto', async () => {
    const section = {
      name: 'section name',
    } as CreateSectionDto;

    await controller.createSectionForProject(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      section,
    );

    expect(service.createSectionForProject).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      section,
    );
  });

  it('should call getSectionsFromProject method on service with project uuid', async () => {
    await controller.getSectionsFromProject(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );

    expect(service.getSectionsFromProject).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });
});

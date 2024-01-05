import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { createMockService } from '../common/util/mockService';
import { Project } from './entities/project.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';

describe('ProjectsController', () => {
  let controller: ProjectsController;
  const service: ProjectsService = createMockService<ProjectsService>({
    createProject: jest.fn(),
    deleteProject: jest.fn(),
    createSectionForProject: jest.fn(),
    getSectionsFromProject: jest.fn(),
  });

  beforeEach(() => {
    controller = new ProjectsController(service);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call findAll method of service', async () => {
    await controller.findAll();
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should call findOne method of service with uuid', async () => {
    await controller.findOne('c7389fc1-0cb7-4ed9-b5e5-d40533d330ca');
    expect(service.findOne).toHaveBeenCalledWith(
      'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
    );
  });

  it('should call create method of service with body', async () => {
    const project = new Project({
      id: 'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
      name: 'title 1',
    });
    await controller.createProject(project);
    expect(service.createProject).toHaveBeenCalledWith(project);
  });

  it('should call update method of service with uuid and body', async () => {
    const project = new Project({
      name: 'title 12',
    });
    await controller.update('0939a10f-6330-49e6-a4a1-76f7e8128b2b', project);
    expect(service.update).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      project,
    );
  });

  it('should call archive method of service with uuid', async () => {
    await controller.archive('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.archive).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });

  it('should call restore method of service with uuid', async () => {
    await controller.restore('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.restore).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });

  it('should call deleteProject method of service with uuid', async () => {
    await controller.deleteProject('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.deleteProject).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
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

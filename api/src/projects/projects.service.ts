import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { Project } from './entities/project.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateProjectDto } from './dto/update-project.dto';
import { isObjectEmpty } from '../common/util/functions';
import { Section } from '../section/entities/section.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
  ) {}

  public createProject(createProjectDto: CreateProjectDto): Promise<Project> {
    const newProject = this.projectRepository.create(createProjectDto);
    return this.projectRepository.save(newProject);
  }

  public findAll(): Promise<Project[]> {
    return this.projectRepository.find();
  }

  public async findOne(projectId: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException();
    }

    return project;
  }

  public async update(
    projectId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    if (isObjectEmpty(updateProjectDto)) {
      throw new BadRequestException();
    }

    const project = await this.projectRepository.preload({
      id: projectId,
      ...updateProjectDto,
    });

    if (!project) {
      throw new NotFoundException();
    }

    return this.projectRepository.save(project);
  }

  public async archive(projectId: string): Promise<Project> {
    const softDeletedItem = await this.projectRepository.softDelete({
      id: projectId,
    });

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.projectRepository
      .createQueryBuilder()
      .where({ id: projectId })
      .withDeleted()
      .getOne();
  }

  public async restore(projectId: string): Promise<Project> {
    const softDeletedItem = await this.projectRepository.restore({
      id: projectId,
    });

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.findOne(projectId);
  }

  public async deleteProject(projectId: string): Promise<Project> {
    return this.projectRepository.remove(await this.findOne(projectId));
  }

  public async getSectionsFromProject(projectId: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: {
        sections: true,
      },
    });

    if (!project) {
      throw new NotFoundException();
    }

    return project;
  }

  public async createSectionForProject(
    projectId: string,
    createSectionDto: CreateSectionDto,
  ): Promise<Section> {
    if (isObjectEmpty(createSectionDto)) {
      throw new BadRequestException();
    }

    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException();
    }

    return this.sectionRepository.save({
      ...createSectionDto,
      project: project,
    });
  }
}

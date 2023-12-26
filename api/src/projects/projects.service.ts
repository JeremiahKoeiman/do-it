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

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  public create(createProjectDto: CreateProjectDto): Promise<Project> {
    const newProject = this.projectRepository.create(createProjectDto);
    return this.projectRepository.save(newProject);
  }

  public findAll(): Promise<Project[]> {
    return this.projectRepository.find();
  }

  public async findOne(id: string): Promise<Project> {
    const project = await this.projectRepository.findOne({ where: { id } });

    if (!project) {
      throw new NotFoundException();
    }

    return project;
  }

  public async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    if (isObjectEmpty(updateProjectDto)) {
      throw new BadRequestException();
    }

    const project = await this.projectRepository.preload({
      id,
      ...updateProjectDto,
    });

    if (!project) {
      throw new NotFoundException();
    }

    return this.projectRepository.save(project);
  }

  public async archive(id: string): Promise<Project> {
    const softDeletedItem = await this.projectRepository.softDelete(id);

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.projectRepository
      .createQueryBuilder()
      .where({ id })
      .withDeleted()
      .getOne();
  }

  public async restore(id: string): Promise<Project> {
    const softDeletedItem = await this.projectRepository.restore(id);

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.findOne(id);
  }

  public async remove(id: string): Promise<Project> {
    return this.projectRepository.remove(await this.findOne(id));
  }
}

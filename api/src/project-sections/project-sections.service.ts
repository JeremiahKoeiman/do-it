import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Project } from '../projects/entities/project.entity';
import { Repository } from 'typeorm';
import { Section } from '../section/entities/section.entity';
import { isObjectEmpty } from '../common/util/functions';
import { CreateSectionDto } from '../section/dto/create-section.dto';

@Injectable()
export class ProjectSectionsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
  ) {}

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

    const { id } = await this.sectionRepository.save({
      ...createSectionDto,
      project: project,
    });

    return this.sectionRepository.findOne({ where: { id } });
  }
}

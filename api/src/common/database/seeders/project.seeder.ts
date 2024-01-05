import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Project } from '../../../projects/entities/project.entity';
import { Section } from '../../../section/entities/section.entity';

@Injectable()
export class ProjectSeeder implements Seeder {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
  ) {}

  public async seed(): Promise<any> {
    const generatedProjects = DataFactory.createForClass(Project).generate(5);
    const savedProjects = await this.projectRepository.save(generatedProjects);

    const sections = [];

    for (const project of savedProjects) {
      const generatedSections = DataFactory.createForClass(Section).generate(3);
      const sectionsAssociatedWithProject = generatedSections.map(
        (section) => ({
          ...section,
          project: project,
        }),
      );

      sections.push(...sectionsAssociatedWithProject);
    }

    return this.sectionRepository.save(sections);
  }

  public async drop(): Promise<void> {
    return this.projectRepository.clear();
  }
}

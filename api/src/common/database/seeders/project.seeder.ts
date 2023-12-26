import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Project } from '../../../projects/entities/project.entity';

@Injectable()
export class ProjectSeeder implements Seeder {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  public async seed(): Promise<Project[]> {
    const projects = DataFactory.createForClass(Project).generate(5);
    return this.projectRepository.save(projects);
  }

  public async drop(): Promise<void> {
    return this.projectRepository.clear();
  }
}

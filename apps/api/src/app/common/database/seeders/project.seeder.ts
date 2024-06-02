import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Project } from '../../../projects/entities/project.entity';
import { Section } from '../../../section/entities/section.entity';
import { Todo } from '../../../todos/entities/todo.entity';

@Injectable()
export class ProjectSeeder implements Seeder {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
  ) {}

  public async seed(): Promise<any> {
    const generatedProjects = DataFactory.createForClass(Project).generate(5);
    const savedProjects = await this.projectRepository.save(generatedProjects);

    const sections = [];
    const todos = [];

    for (const project of savedProjects) {
      const generatedSections = DataFactory.createForClass(Section).generate(
        Math.floor(Math.random() * 5),
      );
      const sectionsAssociatedWithProject = generatedSections.map(
        (section) => ({
          ...section,
          project: project,
        }),
      );

      sections.push(...sectionsAssociatedWithProject);
    }

    const savedSections = await this.sectionRepository.save(sections);

    for (const section of savedSections) {
      const generatedTodos = DataFactory.createForClass(Todo).generate(
        Math.floor(Math.random() * 20),
      );

      const todosAssociatedWithSection = generatedTodos.map((todo) => ({
        ...todo,
        section,
      }));

      todos.push(...todosAssociatedWithSection);
    }

    return await this.todoRepository.save(todos);
  }

  public async drop(): Promise<void> {
    await this.todoRepository.clear();
    await this.sectionRepository.clear();
    return await this.projectRepository.clear();
  }
}

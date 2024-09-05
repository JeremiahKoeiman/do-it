import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Board } from '../../boards/entities/boards.entity';
import { Section } from '../../section/entities/section.entity';
import { Todo } from '../../todos/entities/todo.entity';

@Injectable()
export class BoardSeeder implements Seeder {
  constructor(
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>
  ) {}

  public async seed(): Promise<any> {
    const generatedBoards = DataFactory.createForClass(Board).generate(5);
    const savedBoards = await this.boardRepository.save(generatedBoards);

    const sections = [];
    const todos = [];

    for (const board of savedBoards) {
      const generatedSections = DataFactory.createForClass(Section).generate(Math.floor(Math.random() * 5));
      const sectionsAssociatedWithProject = generatedSections.map(section => ({
        ...section,
        board
      }));

      sections.push(...sectionsAssociatedWithProject);
    }

    const savedSections = await this.sectionRepository.save(sections);

    for (const section of savedSections) {
      const generatedTodos = DataFactory.createForClass(Todo).generate(Math.floor(Math.random() * 20));

      const todosAssociatedWithSection = generatedTodos.map(todo => ({
        ...todo,
        section
      }));

      todos.push(...todosAssociatedWithSection);
    }

    return await this.todoRepository.save(todos);
  }

  public async drop(): Promise<void> {
    await this.todoRepository.clear();
    await this.sectionRepository.clear();
    return await this.boardRepository.clear();
  }
}

import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Section } from '../section/entities/section.entity';
import { Repository } from 'typeorm';
import { Todo } from '../todos/entities/todo.entity';
import { CreateTodoDto } from '../todos/dto/create-todo.dto';
import { isObjectEmpty } from '../common/util/functions';

@Injectable()
export class SectionTodosService {
  constructor(
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
  ) {}

  public async getSectionTodos(sectionId: string): Promise<Todo[]> {
    const section = await this.sectionRepository.findOne({
      where: { id: sectionId },
    });

    if (!section) {
      throw new NotFoundException();
    }

    return this.todoRepository.find({ where: { section: { id: section.id } } });
  }

  public async createTodo(
    sectionId: string,
    createTodoDto: CreateTodoDto,
  ): Promise<Todo> {
    if (isObjectEmpty(createTodoDto)) {
      throw new BadRequestException();
    }

    const section = await this.sectionRepository.findOne({
      where: { id: sectionId },
    });

    if (!section) {
      throw new NotFoundException();
    }

    const newTodo = this.todoRepository.create({
      ...createTodoDto,
      section,
    });

    const { id } = await this.todoRepository.save(newTodo);

    return this.todoRepository.findOne({ where: { id } });
  }
}

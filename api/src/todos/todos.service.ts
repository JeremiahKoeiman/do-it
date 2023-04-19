import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Todo } from './entities/todo.entity';
import { Repository } from 'typeorm';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { isObjectEmpty } from '../common/util/functions';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
  ) {}

  public findAll(): Promise<Todo[]> {
    return this.todoRepository.find();
  }

  public async findOne(id: string): Promise<Todo> {
    const todo = await this.todoRepository.findOne({ where: { id: +id } });

    if (!todo) {
      throw new NotFoundException();
    }

    return todo;
  }

  public create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const newTodo = this.todoRepository.create(createTodoDto);
    return this.todoRepository.save(newTodo);
  }

  public async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    if (isObjectEmpty(updateTodoDto)) {
      throw new BadRequestException();
    }

    const todo = await this.todoRepository.preload({
      id: +id,
      ...updateTodoDto,
    });

    if (!todo) {
      throw new NotFoundException();
    }

    return this.todoRepository.save(todo);
  }

  public async archive(id: string): Promise<Todo> {
    const softDeletedItem = await this.todoRepository.softDelete(id);

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.todoRepository
      .createQueryBuilder()
      .where({ id })
      .withDeleted()
      .getOne();
  }

  public async restore(id: string): Promise<Todo> {
    const softDeletedItem = await this.todoRepository.restore(id);

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.findOne(id);
  }

  public async remove(id: string): Promise<Todo> {
    return this.todoRepository.remove(await this.findOne(id));
  }
}

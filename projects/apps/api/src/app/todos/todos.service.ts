import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Todo as TodoEvent } from '../common/constants/events';
import { isObjectEmpty } from '../common/util/functions';
import { TodoCreatedEvent } from '../events/todo-created.event';

import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
    private readonly eventEmitter: EventEmitter2
  ) {}

  public async create(createTodoDto: CreateTodoDto): Promise<Todo> {
    const newTodo = this.todoRepository.create(createTodoDto);

    await this.todoRepository.save(newTodo);

    this.eventEmitter.emit(TodoEvent.CREATED, new TodoCreatedEvent(newTodo.id));

    return newTodo;
  }

  public async update(id: string, updateTodoDto: UpdateTodoDto): Promise<Todo> {
    if (isObjectEmpty(updateTodoDto)) {
      throw new BadRequestException();
    }

    const todo = await this.todoRepository.preload({
      id,
      ...updateTodoDto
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

    return this.todoRepository.createQueryBuilder().where({ id }).withDeleted().getOne();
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

  public async getTodoWithItsDescendants(id: string): Promise<Todo> {
    const parentTodo = await this.findOne(id);

    return await this.todoRepository.manager.getTreeRepository(Todo).findDescendantsTree(parentTodo, {
      depth: 1
    });
  }

  public async createChildTodo(parentId: string, createTodoDto: CreateTodoDto): Promise<Todo> {
    const parentTodo = await this.findOne(parentId);
    const newChildTodo = this.todoRepository.create(createTodoDto);

    newChildTodo.parent = parentTodo;

    const { id } = await this.todoRepository.save(newChildTodo);

    this.eventEmitter.emit(TodoEvent.CREATED, new TodoCreatedEvent(id));

    return await this.findOne(id);
  }

  private async findOne(id: string): Promise<Todo> {
    const todo = await this.todoRepository.findOne({
      where: { id },
      relations: []
    });

    if (!todo) {
      throw new NotFoundException();
    }

    return todo;
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Todo } from '../../../todos/entities/todo.entity';

@Injectable()
export class TodoSeeder implements Seeder {
  constructor(
    @InjectRepository(Todo)
    private readonly todoRepository: Repository<Todo>,
  ) {}

  public async seed(): Promise<Todo[]> {
    const todos = DataFactory.createForClass(Todo).generate(10);
    return this.todoRepository.save(todos);
  }

  public async drop(): Promise<void> {
    return this.todoRepository.clear();
  }
}

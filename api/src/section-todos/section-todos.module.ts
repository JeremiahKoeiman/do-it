import { Module } from '@nestjs/common';
import { SectionTodosService } from './section-todos.service';
import { SectionTodosController } from './section-todos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Section } from '../section/entities/section.entity';
import { Todo } from '../todos/entities/todo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Section, Todo])],
  controllers: [SectionTodosController],
  providers: [SectionTodosService],
})
export class SectionTodosModule {}

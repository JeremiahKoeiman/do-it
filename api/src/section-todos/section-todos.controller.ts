import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { SectionTodosService } from './section-todos.service';
import { ApiTags } from '@nestjs/swagger';
import { Todo } from '../todos/entities/todo.entity';
import { CreateTodoDto } from '../todos/dto/create-todo.dto';
import { EApiRoutes } from '../common/util/constants';

@ApiTags('Section todos')
@Controller(EApiRoutes.Sections)
export class SectionTodosController {
  constructor(private readonly sectionTodosService: SectionTodosService) {}

  @Get(':sectionId/todos')
  public getSectionTodos(
    @Param('sectionId', new ParseUUIDPipe()) sectionId: string,
  ): Promise<Todo[]> {
    return this.sectionTodosService.getSectionTodos(sectionId);
  }

  @Post(':sectionId/todos')
  public createTodo(
    @Param('sectionId', new ParseUUIDPipe()) sectionId: string,
    @Body() createTodoDto: CreateTodoDto,
  ): Promise<Todo> {
    return this.sectionTodosService.createTodo(sectionId, createTodoDto);
  }
}

import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { TodosService } from './todos.service';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';
import { EApiRoutes } from '../common/util/constants';
import { CreateTodoDto } from './dto/create-todo.dto';

@ApiTags('Todos')
@Controller(EApiRoutes.Todos)
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Post()
  public create(@Body() createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosService.create(createTodoDto);
  }

  @Patch(':id')
  public update(@Param('id', new ParseUUIDPipe()) id: string, @Body() updateTodoDto: UpdateTodoDto): Promise<Todo> {
    return this.todosService.update(id, updateTodoDto);
  }

  @Patch(':id/archive')
  public archive(@Param('id', new ParseUUIDPipe()) id: string): Promise<Todo> {
    return this.todosService.archive(id);
  }

  @Patch(':id/restore')
  public restore(@Param('id', new ParseUUIDPipe()) id: string): Promise<Todo> {
    return this.todosService.restore(id);
  }

  @Delete(':id')
  public remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<Todo> {
    return this.todosService.remove(id);
  }

  @Get(':id/subtasks')
  public getTodoWithItsDescendants(@Param('id', new ParseUUIDPipe()) id: string): Promise<Todo> {
    return this.todosService.getTodoWithItsDescendants(id);
  }

  @Post(':id/subtasks')
  public createChildTodo(@Param('id', new ParseUUIDPipe()) id: string, @Body() createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosService.createChildTodo(id, createTodoDto);
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { TodosService } from './todos.service';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { Todo } from './entities/todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { DataFactory } from 'nestjs-seeder';

@ApiTags('Todos')
@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  public findAll(): Promise<Todo[]> {
    return this.todosService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  public findOne(@Param('id') id: string): Promise<Todo> {
    return this.todosService.findOne(id);
  }

  @Post()
  @ApiCreatedResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiBadRequestResponse({
    schema: { example: new BadRequestException().getResponse() },
  })
  public create(@Body() createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosService.create(createTodoDto);
  }

  @Patch(':id')
  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @ApiBadRequestResponse({
    schema: { example: new BadRequestException().getResponse() },
  })
  public update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
  ): Promise<Todo> {
    return this.todosService.update(id, updateTodoDto);
  }

  @Patch(':id/archive')
  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  public archive(@Param('id') id: string): Promise<Todo> {
    return this.todosService.archive(id);
  }

  @Patch(':id/restore')
  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  public restore(@Param('id') id: string): Promise<Todo> {
    return this.todosService.restore(id);
  }

  @Delete(':id')
  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  public remove(@Param('id') id: string): Promise<Todo> {
    return this.todosService.remove(id);
  }
}

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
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

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(2) },
  })
  @ApiOkResponse({
    schema: { example: [] },
  })
  @Get()
  public findAll(): Promise<Todo[]> {
    return this.todosService.findAll();
  }

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @Get(':id')
  public findOne(@Param('id') id: string): Promise<Todo> {
    return this.todosService.findOne(id);
  }

  @ApiCreatedResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiBadRequestResponse({
    schema: { example: new BadRequestException().getResponse() },
  })
  @Post()
  public create(@Body() createTodoDto: CreateTodoDto): Promise<Todo> {
    return this.todosService.create(createTodoDto);
  }

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @ApiBadRequestResponse({
    schema: { example: new BadRequestException().getResponse() },
  })
  @Put(':id')
  public update(
    @Param('id') id: string,
    @Body() updateTodoDto: UpdateTodoDto,
  ): Promise<Todo> {
    return this.todosService.update(id, updateTodoDto);
  }

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @Put(':id/archive')
  public archive(@Param('id') id: string): Promise<Todo> {
    return this.todosService.archive(id);
  }

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @Put(':id/restore')
  public restore(@Param('id') id: string): Promise<Todo> {
    return this.todosService.restore(id);
  }

  @ApiOkResponse({
    schema: { example: DataFactory.createForClass(Todo).generate(1)[0] },
  })
  @ApiNotFoundResponse({
    schema: { example: new NotFoundException().getResponse() },
  })
  @Delete(':id')
  public remove(@Param('id') id: string): Promise<Todo> {
    return this.todosService.remove(id);
  }
}

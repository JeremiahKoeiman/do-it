import { Todo } from './entities/todo.entity';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { createMockService } from '../common/util/mockService';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { CreateTodoDto } from './dto/create-todo.dto';

describe('TodosController', () => {
  let controller: TodosController;
  const service: TodosService = createMockService<TodosService>({
    getTodoWithItsDescendants: jest.fn(),
    createChildTodo: jest.fn(),
  });

  beforeEach(() => {
    controller = new TodosController(service);
  });

  it('should call getTodoWithItsDescendants method of service with uuid and body', async () => {
    await controller.getTodoWithItsDescendants(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
    );
    expect(service.getTodoWithItsDescendants).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
    );
  });

  it('should call createChildTodo method of service with uuid and body', async () => {
    const todo: CreateTodoDto = {
      title: 'title 12',
      priority: 2,
      completed: 0,
    };

    await controller.createChildTodo(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      todo,
    );
    expect(service.createChildTodo).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      todo,
    );
  });

  it('should call update method of service with uuid and body', async () => {
    const todo: UpdateTodoDto = {
      title: 'title 12',
      priority: 2,
      completed: 0,
    };

    await controller.update('0939a10f-6330-49e6-a4a1-76f7e8128b2b', todo);
    expect(service.update).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      todo,
    );
  });

  it('should call archive method of service with uuid', async () => {
    await controller.archive('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.archive).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });

  it('should call restore method of service with uuid', async () => {
    await controller.restore('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.restore).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });

  it('should call remove method of service with uuid', async () => {
    await controller.remove('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.remove).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });
});

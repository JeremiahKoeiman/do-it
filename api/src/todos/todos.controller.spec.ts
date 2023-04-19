import { Todo } from './entities/todo.entity';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';
import { createMockService } from '../common/util/mockService';

describe('TodosController', () => {
  let controller: TodosController;
  const service: TodosService = createMockService<TodosService>();

  beforeEach(() => {
    controller = new TodosController(service);
  });

  it('should call findAll method of service', async () => {
    await controller.findAll();
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should call findOne method of service with id 1', async () => {
    await controller.findOne('1');
    expect(service.findOne).toHaveBeenCalledWith('1');
  });

  it('should call create method of service with body', async () => {
    const todo: Todo = new Todo({
      id: 1,
      title: 'title 1',
      priority: 2,
      completed: 0,
    });
    await controller.create(todo);
    expect(service.create).toHaveBeenCalledWith(todo);
  });

  it('should call update method of service with id and body', async () => {
    const todo: Todo = new Todo({
      title: 'title 12',
      priority: 2,
      completed: 0,
    });
    await controller.update('12', todo);
    expect(service.update).toHaveBeenCalledWith('12', todo);
  });

  it('should call archive method of service with id 1', async () => {
    await controller.archive('1');
    expect(service.archive).toHaveBeenCalledWith('1');
  });

  it('should call restore method of service with id 1', async () => {
    await controller.restore('1');
    expect(service.restore).toHaveBeenCalledWith('1');
  });

  it('should call remove method of service with id 1', async () => {
    await controller.remove('1');
    expect(service.remove).toHaveBeenCalledWith('1');
  });
});

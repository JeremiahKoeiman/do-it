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

  it('should call findOne method of service with uuid', async () => {
    await controller.findOne('c7389fc1-0cb7-4ed9-b5e5-d40533d330ca');
    expect(service.findOne).toHaveBeenCalledWith(
      'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
    );
  });

  it('should call create method of service with body', async () => {
    const todo: Todo = new Todo({
      id: 'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
      title: 'title 1',
      priority: 2,
      completed: 0,
    });
    await controller.create(todo);
    expect(service.create).toHaveBeenCalledWith(todo);
  });

  it('should call update method of service with uuid and body', async () => {
    const todo: Todo = new Todo({
      title: 'title 12',
      priority: 2,
      completed: 0,
    });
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

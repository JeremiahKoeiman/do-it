import { SectionTodosController } from './section-todos.controller';
import { SectionTodosService } from './section-todos.service';
import { createMockService } from '../common/util/mockService';
import { CreateTodoDto } from '../todos/dto/create-todo.dto';

describe('SectionTodosController', () => {
  let controller: SectionTodosController;
  const service: SectionTodosService = createMockService<SectionTodosService>({
    getSectionTodos: jest.fn(),
    createTodo: jest.fn(),
  });
  const uuid = 'b088e569-68a1-4e3d-be26-a29dc0000300';

  beforeEach(() => {
    controller = new SectionTodosController(service);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call getSectionTodos method on service with uuid', () => {
    controller.getSectionTodos(uuid);
    expect(service.getSectionTodos).toHaveBeenCalledWith(uuid);
  });

  it('should call createTodoInSection on service with uuid', () => {
    const todo: CreateTodoDto = {
      title: 'todo title',
      description: 'description',
      priority: 1,
      completed: 0,
    };
    controller.createTodo(uuid, todo);
    expect(service.createTodo).toHaveBeenCalledWith(uuid, todo);
  });
});

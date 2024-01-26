import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { TodoCreatedEvent } from '../events/todo-created.event';
import { Todo as TodoEvent } from '../common/constants/events';
import { dataSource } from '../../config/ormconfig';

@Injectable()
export class TodosEventListener {
  constructor() {
    dataSource.initialize();
  }

  @OnEvent(TodoEvent.CREATED)
  public async handleTodoCreatedEvent(event: TodoCreatedEvent): Promise<void> {
    await dataSource.query(
      'DELETE from todo_closure WHERE parentId = ? AND childId = ?',
      [event.todoId, event.todoId],
    );
  }
}

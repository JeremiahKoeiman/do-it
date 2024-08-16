export class TodoCreatedEvent {
  public todoId: string;

  constructor(private readonly _todoId: string) {
    this.todoId = this._todoId;
  }
}

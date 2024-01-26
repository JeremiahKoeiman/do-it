export class TodoCreatedEvent {
  public todoId: string;

  constructor(private _todoId: string) {
    this.todoId = this._todoId;
  }
}

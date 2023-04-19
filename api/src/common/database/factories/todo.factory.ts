import { faker } from '@faker-js/faker';
import { Todo } from '../../../todos/entities/todo.entity';
import { dateToSQLDateTime } from '../../util/functions';
import { BaseFactory } from './factory.builder';

export class TodoFactory extends BaseFactory<Todo> {
  public create(instances = 1): Todo[] {
    // eslint-disable-next-line @typescript-eslint/unbound-method
    return super.builder(Todo, this.definition, instances);
  }

  protected definition(): Partial<Todo> {
    return {
      id: faker.datatype.number({ min: 1 }),
      title: faker.lorem.sentence(),
      priority: faker.datatype.number({ min: 1, max: 4 }),
      completed: faker.datatype.number({ min: 0, max: 1 }),
      description: faker.lorem.words(10),
      comment: faker.lorem.paragraph(),
      deadline: dateToSQLDateTime(faker.date.future()),
      reminder: dateToSQLDateTime(faker.date.soon()),
      created_at: dateToSQLDateTime(faker.date.recent()),
    };
  }
}

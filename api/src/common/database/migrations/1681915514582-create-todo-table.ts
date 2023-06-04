import { MigrationInterface, QueryRunner, Table } from 'typeorm';
import { TodoFactory } from '../factories/todo.factory';

export class CreateTodoTable1681915514582 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'todo',
        columns: [
          {
            name: 'id',
            primaryKeyConstraintName: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            isNullable: false,
            isGenerated: true,
            length: '36',
          },
          {
            name: 'title',
            type: 'varchar',
            length: '255',
            isNullable: false,
          },
          {
            name: 'priority',
            type: 'enum',
            enum: ['1', '2', '3', '4'],
            isNullable: false,
            default: '"4"',
          },
          {
            name: 'completed',
            type: 'enum',
            enum: ['0', '1'],
            isNullable: false,
            default: '"0"',
          },
          {
            name: 'description',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'comment',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'deadline',
            isNullable: true,
            type: 'datetime',
          },
          {
            name: 'reminder',
            isNullable: true,
            type: 'datetime',
          },
          {
            name: 'created_at',
            isNullable: false,
            type: 'datetime',
          },
          {
            name: 'updated_at',
            isNullable: true,
            type: 'datetime',
          },
          {
            name: 'deleted_at',
            isNullable: true,
            type: 'datetime',
          },
        ],
      }),
    );

    const todos = new TodoFactory().create(10);
    console.log(todos);
    await queryRunner.manager.save(todos);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('todo');
  }
}

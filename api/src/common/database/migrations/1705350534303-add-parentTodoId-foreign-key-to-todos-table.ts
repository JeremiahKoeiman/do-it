import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddParentTodoIdForeignKeyToTodosTable1705350534303
  implements MigrationInterface
{
  private _foreignKey;

  constructor() {
    this._foreignKey = new TableForeignKey({
      columnNames: ['parentId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'todo',
      onDelete: 'CASCADE',
    });
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'todo',
      new TableColumn({
        name: 'parentId',
        type: 'varchar',
        isNullable: true,
        length: '36',
      }),
    );

    await queryRunner.createForeignKey('todo', this._foreignKey);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('todo', this._foreignKey);
  }
}

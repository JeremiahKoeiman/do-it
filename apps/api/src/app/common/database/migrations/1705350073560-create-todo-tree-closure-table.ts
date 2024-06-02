import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableIndex,
} from 'typeorm';

export class CreateTodoTreeClosureTable1705350073560
  implements MigrationInterface
{
  private _parentForeignKey: TableForeignKey;
  private _childForeignKey: TableForeignKey;
  private _parentIndex: TableIndex;
  private _childIndex: TableIndex;

  constructor() {
    this._parentForeignKey = new TableForeignKey({
      columnNames: ['parentId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'todo',
      onDelete: 'CASCADE',
    });

    this._parentIndex = new TableIndex({
      columnNames: ['parentId'],
    });

    this._childForeignKey = new TableForeignKey({
      columnNames: ['childId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'todo',
      onDelete: 'CASCADE',
    });

    this._childIndex = new TableIndex({
      columnNames: ['childId'],
    });
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    queryRunner.createTable(
      new Table({
        name: 'todo_closure',
        columns: [
          {
            name: 'parentId',
            primaryKeyConstraintName: 'parentId',
            type: 'varchar',
            isPrimary: true,
            isNullable: false,
            length: '36',
          },
          {
            name: 'childId',
            primaryKeyConstraintName: 'childId',
            type: 'varchar',
            isPrimary: true,
            isNullable: false,
            length: '36',
          },
        ],
      }),
    );

    await queryRunner.createForeignKeys('todo_closure', [
      this._parentForeignKey,
      this._childForeignKey,
    ]);

    await queryRunner.createIndex('todo_closure', this._parentIndex);
    await queryRunner.createIndex('todo_closure', this._childIndex);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('todo_closure');
  }
}

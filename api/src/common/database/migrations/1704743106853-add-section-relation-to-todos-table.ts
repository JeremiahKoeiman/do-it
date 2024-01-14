import {
  MigrationInterface,
  QueryRunner,
  TableColumn,
  TableForeignKey,
} from 'typeorm';

export class AddSectionRelationToTodosTable1704743106853
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumn(
      'todo',
      new TableColumn({
        name: 'sectionId',
        type: 'varchar',
        isNullable: false,
        length: '36',
      }),
    );

    const foreignKey = new TableForeignKey({
      columnNames: ['sectionId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'section',
      onDelete: 'CASCADE',
    });
    await queryRunner.createForeignKey('todo', foreignKey);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('todo');
  }
}

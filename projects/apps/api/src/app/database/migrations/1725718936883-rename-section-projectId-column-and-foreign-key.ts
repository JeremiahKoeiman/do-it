import { MigrationInterface, QueryRunner, TableColumn, TableForeignKey } from 'typeorm';

export class RenameSectionProjectIdColumnAndForeignKey1725718936883 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // remove old projectId foreign key in section table
    await queryRunner.dropForeignKey('section', 'projectId');
    await queryRunner.dropColumn('section', 'projectId');

    // create new column and foreign key for boardId
    await queryRunner.addColumn(
      'section',
      new TableColumn({
        name: 'boardId',
        type: 'varchar',
        isNullable: false,
        length: '36'
      })
    );

    const foreignKey = new TableForeignKey({
      name: 'boardId',
      columnNames: ['boardId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'board',
      onDelete: 'CASCADE'
    });

    await queryRunner.createForeignKey('section', foreignKey);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('section', 'boardId');
    await queryRunner.dropColumn('section', 'boardId');

    // create new column and foreign key for projectId
    await queryRunner.addColumn(
      'section',
      new TableColumn({
        name: 'projectId',
        type: 'varchar',
        isNullable: false,
        length: '36'
      })
    );

    const foreignKey = new TableForeignKey({
      name: 'projectId',
      columnNames: ['projectId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'project',
      onDelete: 'CASCADE'
    });

    await queryRunner.createForeignKey('section', foreignKey);
  }
}

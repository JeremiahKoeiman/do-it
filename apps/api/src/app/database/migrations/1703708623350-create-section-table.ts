import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateSectionTable1703708623350 implements MigrationInterface {
  private foreignKeyName: string;

  constructor() {
    this.foreignKeyName = 'projectId';
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'section',
        columns: [
          {
            name: 'id',
            primaryKeyConstraintName: 'id',
            type: 'varchar',
            isPrimary: true,
            generationStrategy: 'uuid',
            isNullable: false,
            isGenerated: true,
            length: '36'
          },
          {
            name: 'name',
            type: 'varchar',
            length: '100',
            isNullable: false
          },
          {
            name: 'projectId',
            type: 'varchar',
            isNullable: false,
            length: '36'
          }
        ]
      })
    );

    const foreignKey = new TableForeignKey({
      name: this.foreignKeyName,
      columnNames: ['projectId'],
      referencedColumnNames: ['id'],
      referencedTableName: 'project',
      onDelete: 'CASCADE'
    });
    await queryRunner.createForeignKey('section', foreignKey);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    queryRunner.dropTable('section');
  }
}

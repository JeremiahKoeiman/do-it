import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateProjectsTable1703622095617 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'project',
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
            name: 'name',
            type: 'varchar',
            length: '100',
            isNullable: false,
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
          }
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('project');
  }
}

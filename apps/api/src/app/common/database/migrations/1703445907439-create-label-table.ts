import { MigrationInterface, QueryRunner, Table } from 'typeorm';

export class CreateLabelTable1703445907439 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'label',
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
        ],
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('label');
  }
}

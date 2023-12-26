import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddDatefieldsToLabelsTable1703622183629
  implements MigrationInterface
{
  public async up(queryRunner: QueryRunner): Promise<void> {
    queryRunner.addColumns('label', [
      new TableColumn({
        name: 'created_at',
        isNullable: false,
        type: 'datetime',
      }),
      new TableColumn({
        name: 'updated_at',
        isNullable: true,
        type: 'datetime',
      }),
      new TableColumn({
        name: 'deleted_at',
        isNullable: true,
        type: 'datetime',
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    queryRunner.dropTable('label');
  }
}

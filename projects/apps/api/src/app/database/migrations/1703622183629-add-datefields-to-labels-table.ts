import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class AddDatefieldsToLabelsTable1703622183629 implements MigrationInterface {
  private tableColumns: TableColumn[];

  constructor() {
    this.tableColumns = [
      new TableColumn({
        name: 'createdAt',
        isNullable: false,
        type: 'datetime'
      }),
      new TableColumn({
        name: 'updatedAt',
        isNullable: true,
        type: 'datetime'
      }),
      new TableColumn({
        name: 'deletedAt',
        isNullable: true,
        type: 'datetime'
      })
    ];
  }

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns('label', this.tableColumns);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumns('label', this.tableColumns);
  }
}

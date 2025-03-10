import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameProjectToBoard1725576083172 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameTable('project', 'board');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameTable('board', 'project');
  }
}

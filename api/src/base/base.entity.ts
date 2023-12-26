import { Factory } from 'nestjs-seeder';
import { BeforeInsert, BeforeRecover, BeforeSoftRemove, BeforeUpdate, CreateDateColumn, DeleteDateColumn, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { dateToSQLDateTime } from '../common/util/functions';

export class BaseEntity {
  @Factory((faker) => faker.string.uuid())
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Factory((faker) => dateToSQLDateTime(faker.date.recent()))
  @CreateDateColumn({
    type: 'datetime',
    name: 'created_at',
    nullable: false,
  })
  public created_at: string;

  @UpdateDateColumn({
    type: 'datetime',
    name: 'updated_at',
    nullable: true,
  })
  public updated_at?: string;

  @DeleteDateColumn({
    type: 'datetime',
    name: 'deleted_at',
    nullable: true,
  })
  public deleted_at?: string;

  @BeforeInsert()
  public insertCreatedAt(): void {
    this.created_at = dateToSQLDateTime();
  }

  @BeforeUpdate()
  public updateUpdatedAt(): void {
    this.updated_at = dateToSQLDateTime();
  }

  @BeforeSoftRemove()
  public updateDeletedAt(): void {
    this.deleted_at = dateToSQLDateTime();
  }

  @BeforeRecover()
  public resetDeletedAt(): void {
    this.deleted_at = undefined;
  }
}

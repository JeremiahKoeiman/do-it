import { Factory } from 'nestjs-seeder';
import {
  BeforeInsert,
  BeforeRecover,
  BeforeSoftRemove,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  UpdateDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../base';
import { dateToSQLDateTime } from '../../common/util/functions';

@Entity()
export class Label extends BaseEntity {
  @Factory((faker) => faker.lorem.word())
  @Column('varchar', { length: 100 })
  public name: string;

  @Factory((faker) => dateToSQLDateTime(faker.date.recent()))
  @CreateDateColumn({
    type: 'datetime',
    name: 'createdAt',
    nullable: false,
  })
  public createdAt: string;

  @UpdateDateColumn({
    type: 'datetime',
    name: 'updatedAt',
    nullable: true,
  })
  public updatedAt?: string;

  @DeleteDateColumn({
    type: 'datetime',
    name: 'deletedAt',
    nullable: true,
  })
  public deletedAt?: string;

  @BeforeInsert()
  public insertCreatedAt(): void {
    this.createdAt = dateToSQLDateTime();
  }

  @BeforeUpdate()
  public updateUpdatedAt(): void {
    this.updatedAt = dateToSQLDateTime();
  }

  @BeforeSoftRemove()
  public updateDeletedAt(): void {
    this.deletedAt = dateToSQLDateTime();
  }

  @BeforeRecover()
  public resetDeletedAt(): void {
    this.deletedAt = undefined;
  }

  constructor(partial: Partial<Label>) {
    super();
    Object.assign(this, partial);
  }
}

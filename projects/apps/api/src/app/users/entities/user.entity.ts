import {
  BeforeInsert,
  BeforeRecover,
  BeforeSoftRemove,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  UpdateDateColumn
} from 'typeorm';
import { BaseEntity } from '../../base';
import { Factory } from 'nestjs-seeder';
import { Exclude } from 'class-transformer';

@Entity()
export class User extends BaseEntity {
  @Factory(faker => faker.internet.exampleEmail())
  @Column('varchar', { length: 255, unique: true })
  public email: string;

  @Factory(faker => faker.internet.password())
  @Exclude({ toPlainOnly: true })
  @Column('varchar')
  public password: string;

  @Factory(faker => faker.date.recent())
  @CreateDateColumn({
    type: 'datetime',
    name: 'createdAt',
    nullable: false
  })
  public createdAt: Date;

  @UpdateDateColumn({
    type: 'datetime',
    name: 'updatedAt',
    nullable: true
  })
  public updatedAt?: Date;

  @DeleteDateColumn({
    type: 'datetime',
    name: 'deletedAt',
    nullable: true
  })
  public deletedAt?: Date;

  constructor(partial: Partial<User>) {
    super();
    Object.assign(this, partial);
  }

  @BeforeInsert()
  public insertCreatedAt(): void {
    this.createdAt = new Date();
  }

  @BeforeUpdate()
  public updateUpdatedAt(): void {
    this.updatedAt = new Date();
  }

  @BeforeSoftRemove()
  public updateDeletedAt(): void {
    this.deletedAt = new Date();
  }

  @BeforeRecover()
  public resetDeletedAt(): void {
    this.deletedAt = undefined;
  }
}

import { dateToSQLDateTime } from '../../common/util/functions';
import { Completed, Priority } from '../../common/util/types';
import {
  BeforeInsert,
  BeforeRecover,
  BeforeSoftRemove,
  BeforeUpdate,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  UpdateDateColumn,
} from 'typeorm';
import { Factory } from 'nestjs-seeder';
import { BaseEntity } from '../../base';
import { Section } from '../../section/entities/section.entity';

@Entity()
export class Todo extends BaseEntity {
  @Factory((faker) => faker.lorem.sentence())
  @Column('varchar', { length: 255 })
  public title: string;

  @Factory((faker) => faker.number.int({ min: 1, max: 4 }))
  @Column({
    type: 'enum',
    enum: Priority,
    nullable: false,
    default: Priority.NORMAL,
  })
  public priority: Priority;

  @Factory((faker) => faker.number.int({ min: 0, max: 1 }))
  @Column({
    type: 'enum',
    enum: Completed,
    nullable: false,
    default: Completed.FALSE,
  })
  public completed: Completed;

  @Factory((faker) => faker.lorem.words(10))
  @Column('varchar', { length: 500, nullable: true })
  public description?: string;

  @Factory((faker) => faker.lorem.paragraph())
  @Column('longtext', { nullable: true })
  public comment?: string;

  @Factory((faker) => dateToSQLDateTime(faker.date.future()))
  @Column({
    type: 'datetime',
    name: 'deadline',
    nullable: true,
  })
  public deadline?: string;

  @Factory((faker) => dateToSQLDateTime(faker.date.soon()))
  @Column({
    type: 'datetime',
    name: 'reminder',
    nullable: true,
  })
  public reminder?: string;

  @ManyToOne(() => Section, (section) => section.todos, {
    cascade: true,
    onDelete: 'CASCADE',
  })
  public section: Section;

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

  constructor(partial: Partial<Todo>) {
    super();
    Object.assign(this, partial);
  }
}

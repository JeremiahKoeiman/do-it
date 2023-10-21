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
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Factory } from 'nestjs-seeder';

@Entity()
export class Todo {
  @Factory((faker) => faker.string.uuid())
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Factory((faker) => faker.lorem.sentence())
  @Column()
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
  @Column({ nullable: true })
  public description?: string;

  @Factory((faker) => faker.lorem.paragraph())
  @Column({ nullable: true })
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

  constructor(partial: Partial<Todo>) {
    Object.assign(this, partial);
  }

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

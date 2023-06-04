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

@Entity()
export class Todo {
  @PrimaryGeneratedColumn('uuid')
  public id: string;

  @Column()
  public title: string;

  @Column({
    type: 'enum',
    enum: Priority,
    nullable: false,
    default: Priority.NORMAL,
  })
  public priority: Priority;

  @Column({
    type: 'enum',
    enum: Completed,
    nullable: false,
    default: Completed.FALSE,
  })
  public completed: Completed;

  @Column({ nullable: true })
  public description?: string;

  @Column({ nullable: true })
  public comment?: string;

  @Column({
    type: 'datetime',
    name: 'deadline',
    nullable: true,
  })
  public deadline?: string;

  @Column({
    type: 'datetime',
    name: 'reminder',
    nullable: true,
  })
  public reminder?: string;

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

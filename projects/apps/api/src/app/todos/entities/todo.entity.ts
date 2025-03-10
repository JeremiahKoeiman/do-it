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
  Relation,
  Tree,
  TreeChildren,
  TreeParent,
  UpdateDateColumn
} from 'typeorm';
import { Factory } from 'nestjs-seeder';
import { BaseEntity } from '../../base';
import { Section } from '../../section/entities/section.entity';

@Entity()
@Tree('closure-table', {
  closureTableName: 'todo',
  ancestorColumnName: () => 'parentId',
  descendantColumnName: () => 'childId'
})
export class Todo extends BaseEntity {
  @Factory(faker => faker.lorem.sentence())
  @Column('varchar', { length: 255 })
  public title: string;

  @Factory(faker => faker.number.int({ min: 1, max: 4 }))
  @Column({
    type: 'enum',
    enum: Priority,
    nullable: false,
    default: Priority.NORMAL
  })
  public priority: Priority;

  @Factory(faker => faker.number.int({ min: 0, max: 1 }))
  @Column({
    type: 'enum',
    enum: Completed,
    nullable: false,
    default: Completed.FALSE
  })
  public completed: Completed;

  @Factory(faker => faker.lorem.words(10))
  @Column('varchar', { length: 500, nullable: true })
  public description?: string;

  @Factory(faker => faker.lorem.paragraph())
  @Column('longtext', { nullable: true })
  public comment?: string;

  @Factory(faker => faker.date.future())
  @Column({
    type: 'datetime',
    name: 'deadline',
    nullable: true
  })
  public deadline?: Date;

  @Factory(faker => faker.date.soon())
  @Column({
    type: 'datetime',
    name: 'reminder',
    nullable: true
  })
  public reminder?: Date;

  @ManyToOne(() => Section, section => section.todos, {
    cascade: true,
    onDelete: 'CASCADE',
    nullable: true
  })
  public section?: Relation<Section>;

  @TreeChildren()
  public children: Relation<Todo[]>;

  @TreeParent({
    onDelete: 'CASCADE'
  })
  public parent: Relation<Todo>;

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

  constructor(partial: Partial<Todo>) {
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

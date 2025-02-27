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
  OneToMany,
  Relation,
  UpdateDateColumn
} from 'typeorm';
import { BaseEntity } from '../../base';
import { Section } from '../../section/entities/section.entity';

@Entity()
export class Board extends BaseEntity {
  @Factory(faker => faker.lorem.word())
  @Column('varchar', { length: 100 })
  public name: string;

  @OneToMany(() => Section, section => section.board)
  public sections?: Relation<Section[]>;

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

  constructor(partial: Partial<Board>) {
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

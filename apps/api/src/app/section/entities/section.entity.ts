import { Column, Entity, ManyToOne, OneToMany, Relation } from 'typeorm';
import { BaseEntity } from '../../base';
import { Factory } from 'nestjs-seeder';
import { Board } from '../../boards/entities/boards.entity';
import { Todo } from '../../todos/entities/todo.entity';

@Entity()
export class Section extends BaseEntity {
  @Factory(faker => faker.lorem.word())
  @Column('varchar', { length: 100 })
  public name: string;

  @ManyToOne(() => Board, board => board.sections, {
    cascade: true,
    onDelete: 'CASCADE'
  })
  public board?: Relation<Board>;

  @OneToMany(() => Todo, todo => todo.section)
  public todos?: Relation<Todo[]>;

  constructor(partial: Partial<Section>) {
    super();
    Object.assign(this, partial);
  }
}

import { Factory } from 'nestjs-seeder';
import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../base';

@Entity()
export class Label extends BaseEntity {
  @Factory((faker) => faker.lorem.word())
  @Column('varchar', { length: 100 })
  public name: string;

  constructor(partial: Partial<Label>) {
    super();
    Object.assign(this, partial);
  }
}

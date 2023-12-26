import { Factory } from 'nestjs-seeder';
import { PrimaryGeneratedColumn } from 'typeorm';

export class BaseEntity {
  @Factory((faker) => faker.string.uuid())
  @PrimaryGeneratedColumn('uuid')
  public id: string;
}

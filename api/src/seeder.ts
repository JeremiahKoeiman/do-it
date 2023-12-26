import { seeder } from 'nestjs-seeder';
import { TodoSeeder } from './common/database/seeders/todo.seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from '../config/ormconfig';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { isTestEnvironment } from './common/util/functions';
import { Todo } from './todos/entities/todo.entity';
import { Label } from './labels/entities/label.entity';
import { LabelSeeder } from './common/database/seeders/label.seeder';

seeder({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () =>
        isTestEnvironment ? testDataSourceOptions : dataSourceOptions,
    }),
    TypeOrmModule.forFeature([Todo, Label]),
  ],
}).run([TodoSeeder, LabelSeeder]);

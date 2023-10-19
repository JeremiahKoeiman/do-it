import { seeder } from 'nestjs-seeder';
import { TodoSeeder } from '../../../../../api/src/common/database/seeders/todo.seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from '../../../../../api/config/ormconfig';
import { testDataSourceOptions } from '../../../../../api/config/test.ormconfig';
import { isTestEnvironment } from '../../../../../api/src/common/util/functions';
import { Todo } from '../../../../../api/src/todos/entities/todo.entity';

seeder({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () =>
        isTestEnvironment ? testDataSourceOptions : dataSourceOptions,
    }),
    TypeOrmModule.forFeature([Todo]),
  ],
}).run([TodoSeeder]);

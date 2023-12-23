import { seeder } from 'nestjs-seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodoSeeder } from '@api/common/database/seeders/todo.seeder';
import { isTestEnvironment } from '@api/common/util/functions';
import { dataSourceOptions } from '@api/config/ormconfig';
import { testDataSourceOptions } from '@api/config/test.ormconfig';
import { Todo } from '@api/todos/entities/todo.entity';

seeder({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => (isTestEnvironment ? testDataSourceOptions : dataSourceOptions)
    }),
    TypeOrmModule.forFeature([Todo])
  ]
}).run([TodoSeeder]);

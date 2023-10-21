import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodosModule } from '../../../../../../api/src/todos/todos.module';
import * as path from 'path';
import { dataSourceOptions } from '../../../../../../api/config/ormconfig';
import { testDataSourceOptions } from '../../../../../../api/config/test.ormconfig';
import { isTestEnvironment } from '../../../../../../api/src/common/util/functions';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: path.resolve(process.cwd(), '../.env')
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => (isTestEnvironment ? testDataSourceOptions : dataSourceOptions)
    }),
    TodosModule
  ]
})
export class AppModule {}

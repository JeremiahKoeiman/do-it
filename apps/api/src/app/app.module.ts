import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as path from 'path';
import { isTestEnvironment } from '@api/common/util/functions';
import { dataSourceOptions } from '@api/config/ormconfig';
import { testDataSourceOptions } from '@api/config/test.ormconfig';
import { TodosModule } from '@api/todos/todos.module';

// console.log('yeet', path.resolve(process.cwd(), '.env'));

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: path.resolve(process.cwd(), '.env')
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => (isTestEnvironment ? testDataSourceOptions : dataSourceOptions)
    }),
    TodosModule
  ]
})
export class AppModule {}

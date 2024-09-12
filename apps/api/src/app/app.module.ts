import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodosModule } from './todos/todos.module';
import * as path from 'path';
import { isTestEnvironment } from './common/util/functions';
import { LabelsModule } from './labels/labels.module';
import { BoardsModule } from './boards/boards.module';
import { SectionTodosModule } from './section-todos/section-todos.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EventListenersModule } from './listeners/event-listeners.module';
import { testDataSourceOptions } from './config/test.ormconfig';
import { dataSourceOptions } from './config/ormconfig';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: path.resolve(process.cwd(), '../.env')
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () => (isTestEnvironment ? testDataSourceOptions : dataSourceOptions)
    }),
    EventEmitterModule.forRoot(),
    TodosModule,
    LabelsModule,
    BoardsModule,
    SectionTodosModule,
    EventListenersModule,
    UsersModule
  ]
})
export class AppModule {}

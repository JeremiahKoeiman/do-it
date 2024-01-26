import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodosModule } from './todos/todos.module';
import * as path from 'path';
import { dataSourceOptions } from '../config/ormconfig';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { isTestEnvironment } from './common/util/functions';
import { LabelsModule } from './labels/labels.module';
import { ProjectsModule } from './projects/projects.module';
import { SectionTodosModule } from './section-todos/section-todos.module';
import { ProjectSectionsModule } from './project-sections/project-sections.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { EventListenersModule } from './listeners/event-listeners.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: path.resolve(process.cwd(), '../.env'),
    }),
    TypeOrmModule.forRootAsync({
      useFactory: () =>
        isTestEnvironment ? testDataSourceOptions : dataSourceOptions,
    }),
    EventEmitterModule.forRoot(),
    TodosModule,
    LabelsModule,
    ProjectsModule,
    SectionTodosModule,
    ProjectSectionsModule,
    EventListenersModule,
  ],
})
export class AppModule {}

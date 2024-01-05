import { seeder } from 'nestjs-seeder';
import { TodoSeeder } from './common/database/seeders/todo.seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { dataSourceOptions } from '../config/ormconfig';
import { testDataSourceOptions } from '../config/test.ormconfig';
import { isTestEnvironment } from './common/util/functions';
import { Todo } from './todos/entities/todo.entity';
import { Label } from './labels/entities/label.entity';
import { LabelSeeder } from './common/database/seeders/label.seeder';
import { Project } from './projects/entities/project.entity';
import { ProjectSeeder } from './common/database/seeders/project.seeder';
import { Section } from './section/entities/section.entity';

seeder({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () =>
        isTestEnvironment ? testDataSourceOptions : dataSourceOptions,
    }),
    TypeOrmModule.forFeature([Todo, Label, Project, Section]),
  ],
}).run([TodoSeeder, LabelSeeder, ProjectSeeder]);

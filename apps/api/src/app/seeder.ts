import { seeder } from 'nestjs-seeder';
import { TypeOrmModule } from '@nestjs/typeorm';
import { isTestEnvironment } from './common/util/functions';
import { Todo } from './todos/entities/todo.entity';
import { Label } from './labels/entities/label.entity';
import { Project } from './projects/entities/project.entity';
import { Section } from './section/entities/section.entity';
import { testDataSourceOptions } from './config/test.ormconfig';
import { dataSourceOptions } from './config/ormconfig';
import { LabelSeeder } from './database/seeders/label.seeder';
import { ProjectSeeder } from './database/seeders/project.seeder';

seeder({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => (isTestEnvironment ? testDataSourceOptions : dataSourceOptions)
    }),
    TypeOrmModule.forFeature([Todo, Label, Project, Section])
  ]
}).run([LabelSeeder, ProjectSeeder]);

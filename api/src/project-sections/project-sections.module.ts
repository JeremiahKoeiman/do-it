import { Module } from '@nestjs/common';
import { ProjectSectionsService } from './project-sections.service';
import { ProjectSectionsController } from './project-sections.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Section } from '../section/entities/section.entity';
import { Project } from '../projects/entities/project.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Project, Section])],
  controllers: [ProjectSectionsController],
  providers: [ProjectSectionsService],
})
export class ProjectSectionsModule {}

import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Project } from './entities/project.entity';
import { Section } from '../section/entities/section.entity';
import { SectionsModule } from '../section/sections.module';

@Module({
  imports: [SectionsModule, TypeOrmModule.forFeature([Project, Section])],
  controllers: [ProjectsController],
  providers: [ProjectsService],
})
export class ProjectsModule {}

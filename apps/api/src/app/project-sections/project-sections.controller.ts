import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ProjectSectionsService } from './project-sections.service';
import { EApiRoutes } from '../common/util/constants';
import { ApiTags } from '@nestjs/swagger';
import { Project } from '../projects/entities/project.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';
import { Section } from '../section/entities/section.entity';

@ApiTags('Project sections')
@Controller(EApiRoutes.Projects)
export class ProjectSectionsController {
  constructor(
    private readonly projectSectionsService: ProjectSectionsService,
  ) {}

  @Post(':projectId/sections')
  public createSectionForProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() createSectionDto: CreateSectionDto,
  ): Promise<Section> {
    return this.projectSectionsService.createSectionForProject(
      projectId,
      createSectionDto,
    );
  }

  @Get(':projectId/sections')
  public getSectionsFromProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectSectionsService.getSectionsFromProject(projectId);
  }
}

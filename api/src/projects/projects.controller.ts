import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ApiTags } from '@nestjs/swagger';
import { Project } from './entities/project.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';
import { Section } from '../section/entities/section.entity';
import { EApiRoutes } from '../common/util/constants';

@ApiTags('Projects')
@Controller(EApiRoutes.Projects)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  public createProject(
    @Body() createProjectDto: CreateProjectDto,
  ): Promise<Project> {
    return this.projectsService.createProject(createProjectDto);
  }

  @Get()
  public findAll(): Promise<Project[]> {
    return this.projectsService.findAll();
  }

  @Get(':projectId')
  public findOne(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectsService.findOne(projectId);
  }

  @Patch(':projectId')
  public update(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    return this.projectsService.update(projectId, updateProjectDto);
  }

  @Patch(':projectId/archive')
  public archive(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectsService.archive(projectId);
  }

  @Patch(':projectId/restore')
  public restore(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectsService.restore(projectId);
  }

  @Delete(':projectId')
  public deleteProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectsService.deleteProject(projectId);
  }

  @Post(':projectId/sections')
  public createSectionForProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
    @Body() createSectionDto: CreateSectionDto,
  ): Promise<Section> {
    return this.projectsService.createSectionForProject(
      projectId,
      createSectionDto,
    );
  }

  @Get(':projectId/sections')
  public getSectionsFromProject(
    @Param('projectId', new ParseUUIDPipe()) projectId: string,
  ): Promise<Project> {
    return this.projectsService.getSectionsFromProject(projectId);
  }
}

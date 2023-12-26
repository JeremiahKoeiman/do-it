import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ApiTags } from '@nestjs/swagger';
import { Project } from './entities/project.entity';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  public create(@Body() createProjectDto: CreateProjectDto): Promise<Project> {
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  public findAll(): Promise<Project[]> {
    return this.projectsService.findAll();
  }

  @Get(':id')
  public findOne(@Param('id') id: string): Promise<Project> {
    return this.projectsService.findOne(id);
  }

  @Patch(':id')
  public update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    return this.projectsService.update(id, updateProjectDto);
  }

  @Patch(':id/archive')
  public archive(@Param('id') id: string): Promise<Project> {
    return this.projectsService.archive(id);
  }

  @Patch(':id/restore')
  public restore(@Param('id') id: string): Promise<Project> {
    return this.projectsService.restore(id);
  }

  @Delete(':id')
  public remove(@Param('id') id: string): Promise<Project> {
    return this.projectsService.remove(id);
  }
}

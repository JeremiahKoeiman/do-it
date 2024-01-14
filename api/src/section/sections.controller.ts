import {
  Controller,
  Body,
  Patch,
  Param,
  Delete,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Section } from '../section/entities/section.entity';
import { SectionsService } from './sections.service';
import { UpdateSectionDto } from './dto/update-section.dto';
import { EApiRoutes } from '../common/util/constants';

@ApiTags('Sections')
@Controller(EApiRoutes.Sections)
export class SectionsController {
  constructor(private readonly sectionsService: SectionsService) {}

  @Patch(':id')
  public update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateSectionDto: UpdateSectionDto,
  ): Promise<Section> {
    return this.sectionsService.update(id, updateSectionDto);
  }

  @Delete(':id')
  public remove(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<Section> {
    return this.sectionsService.remove(id);
  }
}

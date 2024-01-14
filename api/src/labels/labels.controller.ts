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
import { LabelsService } from './labels.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { ApiTags } from '@nestjs/swagger';
import { Label } from './entities/label.entity';
import { EApiRoutes } from '../common/util/constants';

@ApiTags('Labels')
@Controller(EApiRoutes.Labels)
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Post()
  public create(@Body() createLabelDto: CreateLabelDto): Promise<Label> {
    return this.labelsService.create(createLabelDto);
  }

  @Get()
  public findAll(): Promise<Label[]> {
    return this.labelsService.findAll();
  }

  @Get(':id')
  public findOne(@Param('id', new ParseUUIDPipe()) id: string): Promise<Label> {
    return this.labelsService.findOne(id);
  }

  @Patch(':id')
  public update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateLabelDto: UpdateLabelDto,
  ): Promise<Label> {
    return this.labelsService.update(id, updateLabelDto);
  }

  @Delete(':id')
  public remove(@Param('id', new ParseUUIDPipe()) id: string): Promise<Label> {
    return this.labelsService.remove(id);
  }
}

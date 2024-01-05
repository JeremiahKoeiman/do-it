import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { isObjectEmpty } from '../common/util/functions';
import { Section } from '../section/entities/section.entity';
import { UpdateSectionDto } from './dto/update-section.dto';

@Injectable()
export class SectionsService {
  constructor(
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>,
  ) {}

  public async update(
    id: string,
    updateSectionDto: UpdateSectionDto,
  ): Promise<Section> {
    if (isObjectEmpty(updateSectionDto)) {
      throw new BadRequestException();
    }

    const section = await this.sectionRepository.preload({
      id,
      ...updateSectionDto,
    });

    if (!section) {
      throw new NotFoundException();
    }

    return this.sectionRepository.save(section);
  }

  public async remove(id: string): Promise<Section> {
    const section = await this.sectionRepository.findOne({ where: { id } });

    if (!section) {
      throw new NotFoundException();
    }

    return this.sectionRepository.remove(section);
  }
}

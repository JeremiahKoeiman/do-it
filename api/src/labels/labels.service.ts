import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { Label } from './entities/label.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isObjectEmpty } from '../common/util/functions';

@Injectable()
export class LabelsService {
  constructor(
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>,
  ) {}

  public create(createLabelDto: CreateLabelDto): Promise<Label> {
    const newLabel = this.labelRepository.create(createLabelDto);
    return this.labelRepository.save(newLabel);
  }

  public findAll(): Promise<Label[]> {
    return this.labelRepository.find();
  }

  public async findOne(id: string): Promise<Label> {
    const label = await this.labelRepository.findOne({ where: { id } });

    if (!label) {
      throw new NotFoundException();
    }

    return label;
  }

  public async update(
    id: string,
    updateLabelDto: UpdateLabelDto,
  ): Promise<Label> {
    if (isObjectEmpty(updateLabelDto)) {
      throw new BadRequestException();
    }

    const label = await this.labelRepository.preload({
      id,
      ...updateLabelDto,
    });

    if (!label) {
      throw new NotFoundException();
    }

    return this.labelRepository.save(label);
  }

  public async remove(id: string): Promise<Label> {
    return this.labelRepository.remove(await this.findOne(id));
  }
}

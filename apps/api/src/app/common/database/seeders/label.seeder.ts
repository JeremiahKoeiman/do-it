import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataFactory, Seeder } from 'nestjs-seeder';
import { Repository } from 'typeorm';
import { Label } from '../../../labels/entities/label.entity';

@Injectable()
export class LabelSeeder implements Seeder {
  constructor(
    @InjectRepository(Label)
    private readonly labelRepository: Repository<Label>,
  ) {}

  public async seed(): Promise<Label[]> {
    const labels = DataFactory.createForClass(Label).generate(3);
    return this.labelRepository.save(labels);
  }

  public async drop(): Promise<void> {
    return this.labelRepository.clear();
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { UpdateUserDto } from './dto/update-user.dto';
import { isObjectEmpty } from '../common/util/functions';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  public async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id }
    });

    if (!user) {
      throw new NotFoundException();
    }

    return user;
  }

  public async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    if (isObjectEmpty(updateUserDto)) {
      throw new BadRequestException();
    }

    const todo = await this.userRepository.preload({
      id,
      ...updateUserDto
    });

    if (!todo) {
      throw new NotFoundException();
    }

    return this.userRepository.save(todo);
  }

  public async deleteAccount(id: string): Promise<User> {
    return this.userRepository.remove(await this.findOne(id));
  }
}

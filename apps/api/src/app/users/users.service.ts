import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import { hash } from '../common/util/hashing';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  public async create(createUserDto: CreateUserDto): Promise<User> {
    const hashedPassword = await hash(createUserDto.password);

    const userWithHashedPassword = {
      ...createUserDto,
      password: hashedPassword
    } satisfies CreateUserDto;

    const existingUser = await this.userRepository.find({
      where: {
        email: createUserDto.email
      }
    });

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const newUser = this.userRepository.create(userWithHashedPassword);

    return await this.userRepository.save(newUser);
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}

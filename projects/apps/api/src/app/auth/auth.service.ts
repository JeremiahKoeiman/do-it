import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { User } from '../users/entities/user.entity';
import { AuthDto } from './dto/auth.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { hash, isHashMatch } from '../common/util/hashing';

@Injectable()
export class AuthService {
  constructor(@InjectRepository(User) private readonly userRepository: Repository<User>) {}

  public async register(authDto: AuthDto): Promise<unknown> {
    await this.checkIfUserExixtsBasedOnEmail(authDto.email);

    const hashedPassword = await hash(authDto.password);

    const userWithHashedPassword = {
      ...authDto,
      password: hashedPassword
    } satisfies CreateUserDto;

    const newUser = this.userRepository.create(userWithHashedPassword);

    await this.userRepository.save(newUser);
  }

  public async login(authDto: AuthDto): Promise<unknown> {
    const userFound = await this.userRepository.findOne({
      where: {
        email: authDto.email
      }
    });

    if (!userFound) {
      throw new NotFoundException();
    }

    if (!(await isHashMatch(authDto.password, userFound.password))) {
      throw new BadRequestException();
    }
  }

  public async validateUser(email: string, password: string): Promise<User | null> {
    const userFound = await this.userRepository.findOne({
      where: {
        email
      }
    });

    if (!userFound) {
      return null;
    }

    if (!(await isHashMatch(password, userFound.password))) {
      throw new BadRequestException();
    }

    return userFound;
  }

  private async checkIfUserExixtsBasedOnEmail(email: string): Promise<void> {
    const existingUsers = await this.userRepository.find({
      where: {
        email
      }
    });

    if (existingUsers.length) {
      throw new BadRequestException();
    }
  }
}

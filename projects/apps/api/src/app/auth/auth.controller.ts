import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { ApiRoutes } from '../common/util/constants';
import { AuthDto } from './dto/auth.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller(ApiRoutes.Auth)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  public async register(@Body() authDto: AuthDto): Promise<unknown> {
    // TODO: return assess token
    return this.authService.register(authDto);
  }

  @Post('login')
  public async login(@Body() authDto: AuthDto): Promise<unknown> {
    // TODO: return assess token
    return this.authService.login(authDto);
  }
}

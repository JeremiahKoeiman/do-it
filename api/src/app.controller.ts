import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('hello')
  public getHello(): string {
    return this.appService.getHello();
  }

  @Get('bye')
  public getBye(): string {
    return this.appService.getBye();
  }

  @Get('yeet')
  public getYeet(): string {
    return this.appService.getYeet();
  }
}

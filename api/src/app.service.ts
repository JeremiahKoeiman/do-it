import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  public getHello(): string {
    return 'Hello World';
  }

  public getBye(): string {
    return 'Bye!!!!!';
  }

  public getYeet(): string {
    return 'Yeet!!!!!';
  }
}

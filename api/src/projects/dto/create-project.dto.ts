import { IsString, Length } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @Length(0, 100)
  public readonly name: string;
}

import { IsString, Length } from 'class-validator';

export class CreateLabelDto {
  @IsString()
  @Length(0, 100)
  public readonly name: string;
}

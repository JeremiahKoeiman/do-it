import { IsString, Length } from 'class-validator';

export class CreateSectionDto {
  @IsString()
  @Length(0, 100)
  public readonly name: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { Priority, Completed } from '../../common/util/types';

export class CreateTodoDto {
  @IsString()
  public readonly title: string;

  @ApiProperty({ default: 4 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(4)
  public readonly priority: Priority;

  @ApiProperty({ default: 0 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(1)
  public readonly completed: Completed;

  @IsString()
  @IsOptional()
  public readonly description?: string;

  @IsString()
  @IsOptional()
  public readonly comment?: string;

  @IsDate()
  @IsOptional()
  public readonly deadline?: string;

  @IsDate()
  @IsOptional()
  public readonly reminder?: string;
}

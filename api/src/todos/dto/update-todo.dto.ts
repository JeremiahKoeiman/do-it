import { PartialType } from '@nestjs/mapped-types';
/**
 * TODO: Uncomment the import below and remove the import above when this issue is fixed: https://github.com/nestjs/swagger/issues/2437
 */
// import { PartialType } from '@nestjs/swagger';
import { CreateTodoDto } from './create-todo.dto';

export class UpdateTodoDto extends PartialType(CreateTodoDto) {}

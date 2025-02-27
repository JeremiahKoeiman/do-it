import { Controller, Get, Post, Body, Patch, Param, Delete, ParseUUIDPipe } from '@nestjs/common';
import { BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { ApiTags } from '@nestjs/swagger';
import { Board } from './entities/boards.entity';
import { EApiRoutes } from '../common/util/constants';
import { CreateSectionDto } from '../section/dto/create-section.dto';
import { Section } from '../section/entities/section.entity';

@ApiTags('Boards')
@Controller(EApiRoutes.Boards)
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  @Post()
  public createBoard(@Body() createBoardDto: CreateBoardDto): Promise<Board> {
    return this.boardsService.createBoard(createBoardDto);
  }

  @Get()
  public findAll(): Promise<Board[]> {
    return this.boardsService.findAll();
  }

  @Get(':boardId')
  public findOne(@Param('boardId', new ParseUUIDPipe()) boardId: string): Promise<Board> {
    return this.boardsService.findOne(boardId);
  }

  @Patch(':boardId')
  public update(@Param('boardId', new ParseUUIDPipe()) boardId: string, @Body() updateBoardDto: UpdateBoardDto): Promise<Board> {
    return this.boardsService.update(boardId, updateBoardDto);
  }

  @Patch(':boardId/archive')
  public archive(@Param('boardId', new ParseUUIDPipe()) boardId: string): Promise<Board> {
    return this.boardsService.archive(boardId);
  }

  @Patch(':boardId/restore')
  public restore(@Param('boardId', new ParseUUIDPipe()) boardId: string): Promise<Board> {
    return this.boardsService.restore(boardId);
  }

  @Delete(':boardId')
  public deleteBoard(@Param('boardId', new ParseUUIDPipe()) boardId: string): Promise<Board> {
    return this.boardsService.deleteBoard(boardId);
  }

  @Post(':boardId/sections')
  public createSectionForBoard(
    @Param('boardId', new ParseUUIDPipe()) boardId: string,
    @Body() createSectionDto: CreateSectionDto
  ): Promise<Section> {
    return this.boardsService.createSectionForBoard(boardId, createSectionDto);
  }

  @Get(':boardId/sections')
  public getSectionsFromBoard(@Param('boardId', new ParseUUIDPipe()) boardId: string): Promise<Board> {
    return this.boardsService.getSectionsFromBoard(boardId);
  }
}

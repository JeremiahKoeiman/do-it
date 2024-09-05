import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBoardDto } from './dto/create-board.dto';
import { Board } from './entities/boards.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateBoardDto } from './dto/update-board.dto';
import { isObjectEmpty } from '../common/util/functions';

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>
  ) {}

  public createBoard(createBoardDto: CreateBoardDto): Promise<Board> {
    const newBoard = this.boardRepository.create(createBoardDto);
    return this.boardRepository.save(newBoard);
  }

  public findAll(): Promise<Board[]> {
    return this.boardRepository.find();
  }

  public async findOne(boardId: string): Promise<Board> {
    const board = await this.boardRepository.findOne({
      where: { id: boardId }
    });

    if (!board) {
      throw new NotFoundException();
    }

    return board;
  }

  public async update(boardId: string, updateBoardDto: UpdateBoardDto): Promise<Board> {
    if (isObjectEmpty(updateBoardDto)) {
      throw new BadRequestException();
    }

    const board = await this.boardRepository.preload({
      id: boardId,
      ...updateBoardDto
    });

    if (!board) {
      throw new NotFoundException();
    }

    return this.boardRepository.save(board);
  }

  public async archive(boardId: string): Promise<Board> {
    const softDeletedItem = await this.boardRepository.softDelete({
      id: boardId
    });

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.boardRepository.createQueryBuilder().where({ id: boardId }).withDeleted().getOne();
  }

  public async restore(boardId: string): Promise<Board> {
    const softDeletedItem = await this.boardRepository.restore({
      id: boardId
    });

    if (!softDeletedItem.affected) {
      throw new NotFoundException();
    }

    return this.findOne(boardId);
  }

  public async deleteBoard(boardId: string): Promise<Board> {
    return this.boardRepository.remove(await this.findOne(boardId));
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBoardDto } from './dto/create-board.dto';
import { Board } from './entities/boards.entity';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateBoardDto } from './dto/update-board.dto';
import { isObjectEmpty } from '../common/util/functions';
import { Section } from '../section/entities/section.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';

@Injectable()
export class BoardsService {
  constructor(
    @InjectRepository(Board)
    private readonly boardRepository: Repository<Board>,
    @InjectRepository(Section)
    private readonly sectionRepository: Repository<Section>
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

  public async getSectionsFromBoard(boardId: string): Promise<Board> {
    const board = await this.boardRepository.findOne({
      where: { id: boardId },
      relations: {
        sections: true
      }
    });

    if (!board) {
      throw new NotFoundException();
    }

    return board;
  }

  public async createSectionForBoard(boardId: string, createSectionDto: CreateSectionDto): Promise<Section> {
    if (isObjectEmpty(createSectionDto)) {
      throw new BadRequestException();
    }

    const board = await this.boardRepository.findOne({
      where: { id: boardId }
    });

    if (!board) {
      throw new NotFoundException();
    }

    const { id } = await this.sectionRepository.save({
      ...createSectionDto,
      board
    });

    return this.sectionRepository.findOne({ where: { id } });
  }
}

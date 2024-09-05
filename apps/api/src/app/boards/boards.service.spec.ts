import { Test, TestingModule } from '@nestjs/testing';
import { BoardsService } from './boards.service';
import { Board } from './entities/boards.entity';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Section } from '../section/entities/section.entity';

describe('BoardsService', () => {
  let service: BoardsService;
  let mockBoardRepository: DeepMocked<Repository<Board>> = createMock<Repository<Board>>();
  let mockSectionRepository: DeepMocked<Repository<Section>> = createMock<Repository<Section>>();

  const boards = [
    new Board({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1'
    }),
    new Board({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      name: 'title 2'
    }),
    new Board({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      name: 'title 3'
    }),
    new Board({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      name: 'title 4'
    })
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BoardsService,
        {
          provide: getRepositoryToken(Board),
          useValue: mockBoardRepository
        },
        {
          provide: getRepositoryToken(Section),
          useValue: mockSectionRepository
        }
      ]
    }).compile();

    service = module.get<BoardsService>(BoardsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should call findAll on repository', async () => {
      await service.findAll();
      expect(mockBoardRepository.find).toHaveBeenCalled();
    });

    it('should return an array of boards', async () => {
      jest.spyOn(mockBoardRepository, 'find').mockReturnValueOnce(Promise.resolve(boards));
      expect(await service.findAll()).toBe(boards);
    });
  });

  describe('findOne', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const boardToFind = boards.find(board => board.id === id);
      await service.findOne(id);

      jest.spyOn(mockBoardRepository, 'findOne').mockReturnValueOnce(Promise.resolve(boardToFind));

      expect(mockBoardRepository.findOne).toHaveBeenCalledWith({
        where: { id }
      });
    });

    it('should throw NotFoundException when board does not exists', async () => {
      jest.spyOn(service, 'findOne').mockReturnValueOnce(undefined);

      try {
        await service.findOne('5');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });

    it('should return the board with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(await service.findOne('122e2d95-efee-4fb3-9038-1e3ffe972fc2')).toBe(boards[3]);
    });
  });

  describe('createBoard', () => {
    it('should call createBoard on repository and save the created board', async () => {
      const board = new Board({
        id: 'c4f2bde1-3994-49df-ba01-8a1e657ff05b',
        name: 'title 5'
      });
      await service.createBoard(board);
      expect(mockBoardRepository.create).toHaveBeenCalledWith(board);
      expect(mockBoardRepository.save).toHaveBeenCalledWith(board);
    });

    it('should create a new board', async () => {
      const board = new Board({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        name: 'title 5'
      });

      jest.spyOn(mockBoardRepository, 'save').mockReturnValueOnce(Promise.resolve(board));

      expect(await service.createBoard(board)).toBe(board);
    });
  });

  describe('update', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest.spyOn(service, 'update').mockResolvedValue({} as any);

      try {
        await service.update('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', {});
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
      }
    });

    it('should call the preload method on the repository', async () => {
      const id = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      const updatedName = { name: 'updated title' };
      await service.update(id, updatedName);
      expect(mockBoardRepository.preload).toHaveBeenCalledWith({
        id,
        ...updatedName
      });
    });

    it('should throw not found error when board is not found', async () => {
      mockBoardRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('f91187c1-c41b-4e92-a18e-957455785b0b', {
          name: 'new title'
        });
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });

    it('should save the updated board', async () => {
      const updatedBoard = new Board({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        name: 'updated title'
      });

      jest.spyOn(mockBoardRepository, 'preload').mockReturnValueOnce(Promise.resolve(updatedBoard));

      const updatedName = { name: 'updated title' };
      await service.update('3a93a7f6-799c-4c43-a836-89c5c7d33fef', updatedName);
      expect(mockBoardRepository.save).toHaveBeenCalledWith(updatedBoard);
    });
  });

  describe('archive', () => {
    it('should call softDelete method on repository with specific uuid', async () => {
      await service.archive('b2309a6a-1f9f-479f-83c2-ecfe13a93476');
      expect(mockBoardRepository.softDelete).toHaveBeenCalledWith({
        id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476'
      });
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'archive').mockReturnValueOnce(undefined);

      try {
        await service.archive('9743f6c4-4973-497d-82bf-f8d584a5a802');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });

    it('should call the correct methods on createQueryBuilder and return the archived board', async () => {
      const id = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const archivedBoard = new Board({
        id,
        name: 'title 5'
      });

      const mockQueryBuilder = {
        where: jest.fn(),
        withDeleted: jest.fn(),
        getOne: jest.fn().mockReturnValue(archivedBoard)
      } as any;

      mockBoardRepository.createQueryBuilder = jest.fn().mockReturnValue(mockQueryBuilder);

      await service.archive(id);

      expect(mockBoardRepository.createQueryBuilder).toHaveBeenCalled();
      expect(mockBoardRepository.createQueryBuilder).toHaveReturnedWith(mockQueryBuilder);
      expect(mockBoardRepository.createQueryBuilder().where).toHaveBeenCalledWith({
        id
      });
      expect(mockBoardRepository.createQueryBuilder().where({ id }).withDeleted).toHaveBeenCalled();
      expect(mockBoardRepository.createQueryBuilder().where({ id }).withDeleted().getOne).toHaveBeenCalled();
      expect(mockQueryBuilder.getOne()).toBe(archivedBoard);
    });
  });

  describe('restore', () => {
    it('should call restore method on repository with specific uuid', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      await service.restore(uuid);
      expect(mockBoardRepository.restore).toHaveBeenCalledWith({ id: uuid });
    });

    it('shoud throw NotFoundException when no row is affected', async () => {
      jest.spyOn(service, 'restore').mockReturnValueOnce(undefined);

      try {
        await service.restore('215eb3a5-227a-40f8-ad38-780485ff8747');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
      }
    });

    it('should call the findOne method to get the restored board', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      service.findOne = jest.fn();
      await service.restore(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
    });
  });

  describe('deleteBoard', () => {
    it('should delete the selected board', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const mockFn = jest.fn();
      service.findOne = mockFn;

      await service.deleteBoard(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(mockBoardRepository.remove).toHaveBeenCalledWith(mockFn(uuid));
    });
  });
});

import { BoardsController } from './boards.controller';
import { BoardsService } from './boards.service';
import { createMockService } from '../common/util/mockService';
import { Board } from './entities/boards.entity';
import { CreateSectionDto } from '../section/dto/create-section.dto';

describe('BoardsController', () => {
  let controller: BoardsController;
  const service: BoardsService = createMockService<BoardsService>({
    createBoard: jest.fn(),
    deleteBoard: jest.fn(),
    createSectionForBoard: jest.fn(),
    getSectionsFromBoard: jest.fn()
  });

  beforeEach(() => {
    controller = new BoardsController(service);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call findAll method of service', async () => {
    await controller.findAll();
    expect(service.findAll).toHaveBeenCalled();
  });

  it('should call findOne method of service with uuid', async () => {
    await controller.findOne('c7389fc1-0cb7-4ed9-b5e5-d40533d330ca');
    expect(service.findOne).toHaveBeenCalledWith('c7389fc1-0cb7-4ed9-b5e5-d40533d330ca');
  });

  it('should call create method of service with body', async () => {
    const board = new Board({
      id: 'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
      name: 'title 1'
    });
    await controller.createBoard(board);
    expect(service.createBoard).toHaveBeenCalledWith(board);
  });

  it('should call update method of service with uuid and body', async () => {
    const board = new Board({
      name: 'title 12'
    });
    await controller.update('0939a10f-6330-49e6-a4a1-76f7e8128b2b', board);
    expect(service.update).toHaveBeenCalledWith('0939a10f-6330-49e6-a4a1-76f7e8128b2b', board);
  });

  it('should call archive method of service with uuid', async () => {
    await controller.archive('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.archive).toHaveBeenCalledWith('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
  });

  it('should call restore method of service with uuid', async () => {
    await controller.restore('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.restore).toHaveBeenCalledWith('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
  });

  it('should call deleteBoard method of service with uuid', async () => {
    await controller.deleteBoard('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.deleteBoard).toHaveBeenCalledWith('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
  });

  it('should call createSectionForBoard method of service with board uuid and createSectionDto', async () => {
    const section = {
      name: 'section name'
    } as CreateSectionDto;

    await controller.createSectionForBoard('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', section);

    expect(service.createSectionForBoard).toHaveBeenCalledWith('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', section);
  });

  it('should call getSectionsFromBoard method on service with board uuid', async () => {
    await controller.getSectionsFromBoard('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');

    expect(service.getSectionsFromBoard).toHaveBeenCalledWith('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
  });
});

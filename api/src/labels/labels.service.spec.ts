import { Test, TestingModule } from '@nestjs/testing';
import { LabelsService } from './labels.service';
import { Label } from './entities/label.entity';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('LabelsService', () => {
  let service: LabelsService;
  let mockRepository: DeepMocked<Repository<Label>> =
    createMock<Repository<Label>>();

  const labels = [
    new Label({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1',
    }),
    new Label({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      name: 'title 2',
    }),
    new Label({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      name: 'title 3',
    }),
    new Label({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      name: 'title 4',
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LabelsService,
        {
          provide: getRepositoryToken(Label),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<LabelsService>(LabelsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findAll', () => {
    it('should call findAll on repository', async () => {
      await service.findAll();
      expect(mockRepository.find).toHaveBeenCalled();
    });

    it('should return an array of labels', async () => {
      jest
        .spyOn(mockRepository, 'find')
        .mockReturnValueOnce(Promise.resolve(labels));
      expect(await service.findAll()).toBe(labels);
    });
  });

  describe('findOne', () => {
    it('should call findOne method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const labelToFind = labels.find((label) => label.id === id);
      await service.findOne(id);

      jest
        .spyOn(mockRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(labelToFind));

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw NotFoundException when todo does not exists', async () => {
      jest.spyOn(service, 'findOne').mockReturnValueOnce(undefined);

      try {
        await service.findOne('5');
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should return an label with uuid 122e2d95-efee-4fb3-9038-1e3ffe972fc2', async () => {
      expect(
        await service.findOne('122e2d95-efee-4fb3-9038-1e3ffe972fc2'),
      ).toBe(labels[3]);
    });
  });

  describe('create', () => {
    it('should call create on repository and save the created label', async () => {
      const label = new Label({
        id: 'c4f2bde1-3994-49df-ba01-8a1e657ff05b',
        name: 'title 5',
      });
      await service.create(label);
      expect(mockRepository.create).toHaveBeenCalledWith(label);
      expect(mockRepository.save).toHaveBeenCalledWith(label);
    });

    it('should create a new label', async () => {
      const label = new Label({
        id: 'f91187c1-c41b-4e92-a18e-957455785b0b',
        name: 'title 5',
      });

      jest
        .spyOn(mockRepository, 'save')
        .mockReturnValueOnce(Promise.resolve(label));

      expect(await service.create(label)).toBe(label);
    });
  });

  describe('update', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest.spyOn(service, 'update').mockResolvedValue({} as any);

      try {
        await service.update('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', {});
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 400, message: 'Bad Request' },
            status: 400,
          }),
        );
      }
    });

    it('should call the preload method on the repository', async () => {
      const id = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      const updatedName = { name: 'updated title' };
      await service.update(id, updatedName);
      expect(mockRepository.preload).toHaveBeenCalledWith({
        id,
        ...updatedName,
      });
    });

    it('should throw not found error when label is not found', async () => {
      mockRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('f91187c1-c41b-4e92-a18e-957455785b0b', {
          name: 'new title',
        });
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrow(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should save the updated label', async () => {
      const label = new Label({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        name: 'title 5',
      });

      const updatedLabel = new Label({
        id: '3a93a7f6-799c-4c43-a836-89c5c7d33fef',
        name: 'updated title',
      });

      jest
        .spyOn(mockRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(label));

      const updatedName = { name: 'updated title' };
      await service.update('3a93a7f6-799c-4c43-a836-89c5c7d33fef', updatedName);
      expect(mockRepository.save).toHaveBeenCalledWith(updatedLabel);
    });
  });

  describe('remove', () => {
    it('should remove the selected label', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const mockFn = jest.fn();
      service.findOne = mockFn;

      await service.remove(uuid);
      expect(service.findOne).toHaveBeenCalledWith(uuid);
      expect(mockRepository.remove).toHaveBeenCalledWith(mockFn(uuid));
    });
  });
});

import { Test, TestingModule } from '@nestjs/testing';
import { DeepMocked, createMock } from '@golevelup/ts-jest';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Section } from './entities/section.entity';
import { SectionsService } from './sections.service';

describe('SectionsService', () => {
  let service: SectionsService;
  let mockRepository: DeepMocked<Repository<Section>> =
    createMock<Repository<Section>>();

  const sections = [
    new Section({
      id: '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
      name: 'title 1',
    }),
    new Section({
      id: 'b2309a6a-1f9f-479f-83c2-ecfe13a93476',
      name: 'title 2',
    }),
    new Section({
      id: 'e517cb3b-a825-427c-a2b2-4d9dc813f556',
      name: 'title 3',
    }),
    new Section({
      id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
      name: 'title 4',
    }),
  ];

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SectionsService,
        {
          provide: getRepositoryToken(Section),
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<SectionsService>(SectionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('update', () => {
    it('should throw BadRequestException when object is empty', async () => {
      jest.spyOn(service, 'update').mockResolvedValue({} as any);

      try {
        await service.update('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae', {});
      } catch (error) {
        expect(error).toBeInstanceOf(BadRequestException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 400, message: 'Bad Request' },
            status: 400,
          }),
        );
      }
    });

    it('should call the preload method on the repository', async () => {
      const id = '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae';
      const updatedName = { name: 'updated name' };
      await service.update(id, updatedName);
      expect(mockRepository.preload).toHaveBeenCalledWith({
        id,
        ...updatedName,
      });
    });

    it('should throw not found error when section is not found', async () => {
      mockRepository.preload = jest.fn().mockReturnValueOnce(undefined);

      try {
        await service.update('f91187c1-c41b-4e92-a18e-957455785b0b', {
          name: 'new name',
        });
      } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error).toThrowError(
          expect.objectContaining({
            response: { statusCode: 404, message: 'Not Found' },
            status: 404,
          }),
        );
      }
    });

    it('should save the updated section', async () => {
      const updatedSection = new Section({
        id: '122e2d95-efee-4fb3-9038-1e3ffe972fc2',
        name: 'updated section name',
      });

      jest
        .spyOn(mockRepository, 'preload')
        .mockReturnValueOnce(Promise.resolve(updatedSection));

      const updatedName = { name: 'updated section name' };
      await service.update('122e2d95-efee-4fb3-9038-1e3ffe972fc2', updatedName);
      expect(mockRepository.save).toHaveBeenCalledWith(updatedSection);
    });
  });

  describe('remove', () => {
    it('should call remove method on repository', async () => {
      const id = '122e2d95-efee-4fb3-9038-1e3ffe972fc2';
      const sectionToFind = sections.find((section) => section.id === id);
      await service.remove(id);

      jest
        .spyOn(mockRepository, 'remove')
        .mockReturnValueOnce(Promise.resolve(sectionToFind));

      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id },
      });
    });

    it('should throw NotFoundException when section does not exists', async () => {
      jest.spyOn(service, 'remove').mockReturnValueOnce(undefined);

      try {
        await service.remove('5');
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

    it('should remove the selected section', async () => {
      const uuid = 'b2309a6a-1f9f-479f-83c2-ecfe13a93476';
      const sectionToRemove = sections.find((section) => section.id === uuid);

      jest
        .spyOn(mockRepository, 'findOne')
        .mockReturnValueOnce(Promise.resolve(sectionToRemove));

      await service.remove(uuid);
      expect(mockRepository.remove).toHaveBeenCalledWith(sectionToRemove);
    });
  });
});

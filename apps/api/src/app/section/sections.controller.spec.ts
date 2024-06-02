import { createMockService } from '../common/util/mockService';
import { SectionsService } from './sections.service';
import { SectionsController } from './sections.controller';
import { Section } from './entities/section.entity';

describe('SectionsController', () => {
  let controller: SectionsController;
  const service: SectionsService = createMockService<SectionsService>();

  beforeEach(() => {
    controller = new SectionsController(service);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should call update method of service with uuid and body', async () => {
    const section = new Section({
      name: 'title 12',
    });
    await controller.update('0939a10f-6330-49e6-a4a1-76f7e8128b2b', section);
    expect(service.update).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      section,
    );
  });

  it('should call remove method of service with uuid', async () => {
    await controller.remove('0939a10f-6330-49e6-a4a1-76f7e8128b2b');
    expect(service.remove).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
    );
  });
});

import { createMockService } from '../common/util/mockService';
import { Label } from './entities/label.entity';
import { LabelsController } from './labels.controller';
import { LabelsService } from './labels.service';

describe('LabelsController', () => {
  let controller: LabelsController;
  const service: LabelsService = createMockService<LabelsService>();

  beforeEach(() => {
    controller = new LabelsController(service);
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
    expect(service.findOne).toHaveBeenCalledWith(
      'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
    );
  });

  it('should call create method of service with body', async () => {
    const label: Label = new Label({
      id: 'c7389fc1-0cb7-4ed9-b5e5-d40533d330ca',
      name: 'title 1',
    });
    await controller.create(label);
    expect(service.create).toHaveBeenCalledWith(label);
  });

  it('should call update method of service with uuid and body', async () => {
    const label: Label = new Label({
      name: 'title 12',
    });
    await controller.update('0939a10f-6330-49e6-a4a1-76f7e8128b2b', label);
    expect(service.update).toHaveBeenCalledWith(
      '0939a10f-6330-49e6-a4a1-76f7e8128b2b',
      label,
    );
  });

  it('should call remove method of service with uuid', async () => {
    await controller.remove('7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae');
    expect(service.remove).toHaveBeenCalledWith(
      '7a6e75cc-aa46-4f7f-a0d3-4984cf91d0ae',
    );
  });
});

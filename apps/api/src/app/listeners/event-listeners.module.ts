import { Module } from '@nestjs/common';
import { TodosEventListener } from './todos-event.listener';

@Module({
  providers: [TodosEventListener],
})
export class EventListenersModule {}

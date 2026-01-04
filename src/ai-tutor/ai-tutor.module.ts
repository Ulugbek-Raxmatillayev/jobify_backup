import { Module } from '@nestjs/common';
import { AITutorService } from './ai-tutor.service';
import { AITutorController } from './ai-tutor.controller';

@Module({
  controllers: [AITutorController],
  providers: [AITutorService],
  exports: [AITutorService],
})
export class AITutorModule {}


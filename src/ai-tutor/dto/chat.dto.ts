import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsOptional, IsEnum } from 'class-validator';
import { WorkerProfession } from '../../common/types/prisma-enums';

export class ChatDto {
  @ApiProperty({ example: 'What are my rights in a contract dispute?' })
  @IsString()
  @MinLength(10)
  question: string;

  @ApiProperty({ enum: WorkerProfession, required: false })
  @IsOptional()
  @IsEnum(WorkerProfession)
  profession?: WorkerProfession;
}


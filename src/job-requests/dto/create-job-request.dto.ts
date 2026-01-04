import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, MinLength } from 'class-validator';
import { WorkerProfession } from '../../common/types/prisma-enums';

export class CreateJobRequestDto {
  @ApiProperty({ enum: WorkerProfession, example: 'LAWYER' })
  @IsEnum(WorkerProfession)
  profession: WorkerProfession;

  @ApiProperty({ example: 'Contract Review Needed' })
  @IsString()
  @MinLength(5)
  subject: string;

  @ApiProperty({ example: 'I need help reviewing a commercial contract...' })
  @IsString()
  @MinLength(20)
  problemDescription: string;
}


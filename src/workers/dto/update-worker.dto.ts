import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsEnum } from 'class-validator';
import { WorkerProfession } from '../../common/types/prisma-enums';

export class UpdateWorkerDto {
  @ApiPropertyOptional({ example: 'Contract Law' })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiPropertyOptional({ example: 'Experienced lawyer...' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: ['Contract Review', 'Legal Consultation'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  skills?: string[];

  @ApiPropertyOptional({ example: 'Tashkent, Uzbekistan' })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiPropertyOptional({ example: '10+ years' })
  @IsOptional()
  @IsString()
  experience?: string;
}


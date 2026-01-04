import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RequestStatus } from '../../common/types/prisma-enums';

export class UpdateRequestStatusDto {
  @ApiProperty({ enum: RequestStatus, example: 'ACCEPTED' })
  @IsEnum(RequestStatus)
  status: RequestStatus;

  @ApiProperty({ example: 'I can help with this...', required: false })
  @IsOptional()
  @IsString()
  workerResponse?: string;
}


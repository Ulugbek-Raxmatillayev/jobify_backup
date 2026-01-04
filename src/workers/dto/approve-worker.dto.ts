import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class ApproveWorkerDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  isApproved: boolean;
}


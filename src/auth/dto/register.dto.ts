import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { WorkerProfession } from '../../common/types/prisma-enums';

export class RegisterDto {
  @ApiProperty({ example: 'john.doe@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePassword123!' })
  @IsString()
  @MinLength(8)
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '+998901234567', required: false })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    enum: ['USER', 'WORKER'],
    example: 'USER',
    description: 'User role - USER or WORKER',
  })
  @IsEnum(['USER', 'WORKER'])
  role: 'USER' | 'WORKER';

  @ApiProperty({
    enum: ['LAWYER', 'DEVELOPER', 'DESIGNER', 'SMM'],
    example: 'LAWYER',
    required: false,
    description: 'Required if role is WORKER',
  })
  @IsOptional()
  @IsEnum(WorkerProfession)
  profession?: WorkerProfession;

  @ApiProperty({ example: 'Contract Law Specialist', required: false })
  @IsOptional()
  @IsString()
  specialization?: string;

  @ApiProperty({ example: 'Experienced lawyer...', required: false })
  @IsOptional()
  @IsString()
  bio?: string;
}


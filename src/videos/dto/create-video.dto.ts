import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsOptional, MinLength } from 'class-validator';

export class CreateVideoDto {
  @ApiProperty({ example: 'Understanding Contract Terms' })
  @IsString()
  @MinLength(5)
  title: string;

  @ApiProperty({ example: 'A comprehensive guide...', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'Contract Law' })
  @IsString()
  category: string;

  @ApiProperty({ example: ['contract', 'legal', 'business'] })
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiProperty({ example: 'https://cloudinary.com/video.mp4' })
  @IsString()
  videoUrl: string;

  @ApiProperty({ example: 'https://cloudinary.com/thumb.jpg', required: false })
  @IsOptional()
  @IsString()
  thumbnailUrl?: string;
}


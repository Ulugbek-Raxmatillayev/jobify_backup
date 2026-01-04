import { Controller, Get, Param, Query } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
} from '@nestjs/swagger';
import { LawsService } from './laws.service';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('laws')
@Controller('laws')
export class LawsController {
  constructor(private readonly lawsService: LawsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all laws' })
  @ApiQuery({ name: 'category', required: false })
  @ApiResponse({ status: 200, description: 'Laws retrieved' })
  async getAllLaws(
    @Query() pagination: PaginationDto,
    @Query('category') category?: string,
  ) {
    return this.lawsService.getAllLaws(
      category,
      pagination.page,
      pagination.limit,
    );
  }

  @Public()
  @Get('categories')
  @ApiOperation({ summary: 'Get all law categories' })
  @ApiResponse({ status: 200, description: 'Categories retrieved' })
  async getCategories() {
    return this.lawsService.getCategories();
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get law by ID' })
  @ApiResponse({ status: 200, description: 'Law retrieved' })
  async getLawById(@Param('id') id: string) {
    return this.lawsService.getLawById(id);
  }
}


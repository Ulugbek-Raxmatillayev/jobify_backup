import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { VideosService } from './videos.service';
import { CreateVideoDto } from './dto/create-video.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole } from '../common/types/prisma-enums';

@ApiTags('videos')
@ApiBearerAuth('JWT-auth')
@Controller('videos')
@UseGuards(JwtAuthGuard)
export class VideosController {
  constructor(private readonly videosService: VideosService) {}

  @Post()
  @Roles(UserRole.WORKER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Upload a new video (Worker only)' })
  @ApiResponse({ status: 201, description: 'Video uploaded' })
  async createVideo(
    @CurrentUser() user: any,
    @Body() dto: CreateVideoDto,
  ) {
    return this.videosService.createVideoByUserId(user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all videos' })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'workerId', required: false })
  @ApiResponse({ status: 200, description: 'Videos retrieved' })
  async getAllVideos(
    @Query() pagination: PaginationDto,
    @Query('category') category?: string,
    @Query('workerId') workerId?: string,
  ) {
    return this.videosService.getAllVideos(
      category,
      workerId,
      pagination.page,
      pagination.limit,
    );
  }

  @Get('me')
  @Roles(UserRole.WORKER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get my videos (Worker only)' })
  @ApiResponse({ status: 200, description: 'Videos retrieved' })
  async getMyVideos(
    @CurrentUser() user: any,
    @Query() pagination: PaginationDto,
  ) {
    return this.videosService.getMyVideosByUserId(
      user.id,
      pagination.page,
      pagination.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get video by ID' })
  @ApiResponse({ status: 200, description: 'Video retrieved' })
  async getVideoById(@Param('id') id: string) {
    return this.videosService.getVideoById(id);
  }

  @Delete(':id')
  @Roles(UserRole.WORKER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Delete video (Worker only)' })
  @ApiResponse({ status: 200, description: 'Video deleted' })
  async deleteVideo(@Param('id') id: string, @CurrentUser() user: any) {
    return this.videosService.deleteVideoByUserId(id, user.id);
  }
}


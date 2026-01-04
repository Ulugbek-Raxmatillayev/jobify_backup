import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AITutorService } from './ai-tutor.service';
import { ChatDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('ai')
@ApiBearerAuth('JWT-auth')
@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AITutorController {
  constructor(private readonly aiTutorService: AITutorService) {}

  @Post('chat')
  @ApiOperation({ summary: 'Chat with AI legal assistant' })
  @ApiResponse({ status: 201, description: 'AI response generated' })
  async chat(@CurrentUser() user: any, @Body() dto: ChatDto) {
    return this.aiTutorService.chat(user.id, dto);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get user AI chat sessions' })
  @ApiResponse({ status: 200, description: 'Sessions retrieved' })
  async getUserSessions(
    @CurrentUser() user: any,
    @Query() pagination: PaginationDto,
  ) {
    return this.aiTutorService.getUserSessions(
      user.id,
      pagination.page,
      pagination.limit,
    );
  }
}


import {
  Controller,
  Get,
  Put,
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
import { WorkersService } from './workers.service';
import { UpdateWorkerDto } from './dto/update-worker.dto';
import { ApproveWorkerDto } from './dto/approve-worker.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, WorkerProfession } from '../common/types/prisma-enums';

@ApiTags('workers')
@ApiBearerAuth('JWT-auth')
@Controller('workers')
@UseGuards(JwtAuthGuard)
export class WorkersController {
  constructor(private readonly workersService: WorkersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all workers' })
  @ApiQuery({ name: 'profession', enum: WorkerProfession, required: false })
  @ApiQuery({ name: 'isApproved', type: Boolean, required: false })
  @ApiResponse({ status: 200, description: 'Workers retrieved' })
  async getAllWorkers(
    @Query() pagination: PaginationDto,
    @Query('profession') profession?: WorkerProfession,
    @Query('isApproved') isApproved?: string,
  ) {
    return this.workersService.getAllWorkers(
      profession,
      isApproved === 'true' ? true : isApproved === 'false' ? false : undefined,
      pagination.page,
      pagination.limit,
    );
  }

  @Get('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.WORKER)
  @ApiOperation({ summary: 'Get current worker profile' })
  @ApiResponse({ status: 200, description: 'Worker profile retrieved' })
  async getMyProfile(@CurrentUser() user: any) {
    return this.workersService.getMyProfile(user.id);
  }

  @Put('me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.WORKER)
  @ApiOperation({ summary: 'Update current worker profile' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  async updateMyProfile(
    @CurrentUser() user: any,
    @Body() dto: UpdateWorkerDto,
  ) {
    return this.workersService.updateMyProfile(user.id, dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get worker by ID' })
  @ApiResponse({ status: 200, description: 'Worker retrieved' })
  async getWorkerById(@Param('id') id: string) {
    return this.workersService.getWorkerById(id);
  }

  @Put(':id/approve')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Approve/reject worker (Admin only)' })
  @ApiResponse({ status: 200, description: 'Worker approval updated' })
  async approveWorker(
    @Param('id') id: string,
    @Body() dto: ApproveWorkerDto,
  ) {
    return this.workersService.approveWorker(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Delete worker (Admin only)' })
  @ApiResponse({ status: 200, description: 'Worker deleted' })
  async deleteWorker(@Param('id') id: string) {
    return this.workersService.deleteWorker(id);
  }
}


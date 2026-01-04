import {
  Controller,
  Get,
  Post,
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
import { JobRequestsService } from './job-requests.service';
import { CreateJobRequestDto } from './dto/create-job-request.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UserRole, RequestStatus, WorkerProfession } from '../common/types/prisma-enums';

@ApiTags('requests')
@ApiBearerAuth('JWT-auth')
@Controller('requests')
@UseGuards(JwtAuthGuard)
export class JobRequestsController {
  constructor(private readonly jobRequestsService: JobRequestsService) {}

  @Post()
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Create a new job request' })
  @ApiResponse({ status: 201, description: 'Request created' })
  async createRequest(
    @CurrentUser() user: any,
    @Body() dto: CreateJobRequestDto,
  ) {
    return this.jobRequestsService.createRequest(user.id, dto);
  }

  @Get('user')
  @Roles(UserRole.USER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get current user requests' })
  @ApiResponse({ status: 200, description: 'Requests retrieved' })
  async getUserRequests(
    @CurrentUser() user: any,
    @Query() pagination: PaginationDto,
  ) {
    return this.jobRequestsService.getUserRequests(
      user.id,
      pagination.page,
      pagination.limit,
    );
  }

  @Get('worker')
  @Roles(UserRole.WORKER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get worker requests' })
  @ApiQuery({ name: 'status', enum: RequestStatus, required: false })
  @ApiResponse({ status: 200, description: 'Requests retrieved' })
  async getWorkerRequests(
    @CurrentUser() user: any,
    @Query() pagination: PaginationDto,
    @Query('status') status?: RequestStatus,
  ) {
    return this.jobRequestsService.getWorkerRequestsByUserId(
      user.id,
      status,
      pagination.page,
      pagination.limit,
    );
  }

  @Put(':id/status')
  @Roles(UserRole.WORKER)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Update request status (Worker only)' })
  @ApiResponse({ status: 200, description: 'Status updated' })
  async updateRequestStatus(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateRequestStatusDto,
  ) {
    return this.jobRequestsService.updateRequestStatusByUserId(
      id,
      user.id,
      dto,
    );
  }

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get all requests (Admin only)' })
  @ApiQuery({ name: 'status', enum: RequestStatus, required: false })
  @ApiQuery({ name: 'profession', enum: WorkerProfession, required: false })
  @ApiResponse({ status: 200, description: 'Requests retrieved' })
  async getAllRequests(
    @Query() pagination: PaginationDto,
    @Query('status') status?: RequestStatus,
    @Query('profession') profession?: WorkerProfession,
  ) {
    return this.jobRequestsService.getAllRequests(
      status,
      profession,
      pagination.page,
      pagination.limit,
    );
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Delete request (Admin only)' })
  @ApiResponse({ status: 200, description: 'Request deleted' })
  async deleteRequest(@Param('id') id: string) {
    return this.jobRequestsService.deleteRequest(id);
  }
}


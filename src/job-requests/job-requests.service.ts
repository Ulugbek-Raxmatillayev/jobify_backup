import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJobRequestDto } from './dto/create-job-request.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';
import { RequestStatus, WorkerProfession } from '../common/types/prisma-enums';

@Injectable()
export class JobRequestsService {
  constructor(private prisma: PrismaService) {}

  async createRequest(userId: string, dto: CreateJobRequestDto) {
    return this.prisma.jobRequest.create({
      data: {
        userId,
        profession: dto.profession,
        subject: dto.subject,
        problemDescription: dto.problemDescription,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });
  }

  async getUserRequests(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [requests, total] = await Promise.all([
      this.prisma.jobRequest.findMany({
        where: { userId },
        skip,
        take: limit,
        include: {
          worker: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.jobRequest.count({ where: { userId } }),
    ]);

    return {
      data: requests,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getWorkerRequests(
    workerId: string,
    status?: RequestStatus,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const workerProfession = await this.getWorkerProfession(workerId);
    const where: any = {
      profession: workerProfession,
      OR: [
        { workerId },
        { workerId: null, status: 'PENDING' },
      ],
    };

    if (status) {
      where.status = status;
    }

    const [requests, total] = await Promise.all([
      this.prisma.jobRequest.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.jobRequest.count({ where }),
    ]);

    return {
      data: requests,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getWorkerRequestsByUserId(
    userId: string,
    status?: RequestStatus,
    page: number = 1,
    limit: number = 10,
  ) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      select: { id: true, profession: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.getWorkerRequests(worker.id, status, page, limit);
  }

  async updateRequestStatus(
    requestId: string,
    workerId: string,
    dto: UpdateRequestStatusDto,
  ) {
    const request = await this.prisma.jobRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.workerId && request.workerId !== workerId) {
      throw new ForbiddenException('You are not assigned to this request');
    }

    // If accepting, assign worker
    if (dto.status === RequestStatus.ACCEPTED && !request.workerId) {
      return this.prisma.jobRequest.update({
        where: { id: requestId },
        data: {
          workerId,
          status: dto.status,
          workerResponse: dto.workerResponse,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          worker: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
      });
    }

    return this.prisma.jobRequest.update({
      where: { id: requestId },
      data: {
        status: dto.status,
        workerResponse: dto.workerResponse,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        worker: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });
  }

  async getAllRequests(
    status?: RequestStatus,
    profession?: WorkerProfession,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (profession) {
      where.profession = profession;
    }

    const [requests, total] = await Promise.all([
      this.prisma.jobRequest.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          worker: {
            include: {
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.jobRequest.count({ where }),
    ]);

    return {
      data: requests,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async deleteRequest(requestId: string) {
    const request = await this.prisma.jobRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    await this.prisma.jobRequest.delete({
      where: { id: requestId },
    });

    return { message: 'Request deleted successfully' };
  }

  async updateRequestStatusByUserId(
    requestId: string,
    userId: string,
    dto: UpdateRequestStatusDto,
  ) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.updateRequestStatus(requestId, worker.id, dto);
  }

  private async getWorkerProfession(workerId: string): Promise<WorkerProfession> {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
      select: { profession: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    return worker.profession;
  }
}


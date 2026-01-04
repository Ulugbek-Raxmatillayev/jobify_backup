import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateWorkerDto } from './dto/update-worker.dto';
import { ApproveWorkerDto } from './dto/approve-worker.dto';
import { WorkerProfession } from '../common/types/prisma-enums';

@Injectable()
export class WorkersService {
  constructor(private prisma: PrismaService) {}

  async getAllWorkers(
    profession?: WorkerProfession,
    isApproved?: boolean,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (profession) {
      where.profession = profession;
    }
    if (isApproved !== undefined) {
      where.isApproved = isApproved;
    }

    const [workers, total] = await Promise.all([
      this.prisma.worker.findMany({
        where,
        skip,
        take: limit,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              phone: true,
            },
          },
          _count: {
            select: {
              jobRequests: true,
              videos: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.worker.count({ where }),
    ]);

    return {
      data: workers,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getWorkerById(workerId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        videos: {
          take: 10,
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: {
            jobRequests: true,
            videos: true,
          },
        },
      },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    return worker;
  }

  async getMyProfile(userId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
        _count: {
          select: {
            jobRequests: true,
            videos: true,
          },
        },
      },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return worker;
  }

  async updateMyProfile(userId: string, dto: UpdateWorkerDto) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.prisma.worker.update({
      where: { userId },
      data: dto,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async approveWorker(workerId: string, dto: ApproveWorkerDto) {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    return this.prisma.worker.update({
      where: { id: workerId },
      data: { isApproved: dto.isApproved },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async deleteWorker(workerId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { id: workerId },
    });

    if (!worker) {
      throw new NotFoundException('Worker not found');
    }

    await this.prisma.worker.delete({
      where: { id: workerId },
    });

    return { message: 'Worker deleted successfully' };
  }
}


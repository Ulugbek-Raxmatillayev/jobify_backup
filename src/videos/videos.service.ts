import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVideoDto } from './dto/create-video.dto';

@Injectable()
export class VideosService {
  constructor(private prisma: PrismaService) {}

  async createVideo(workerId: string, dto: CreateVideoDto) {
    return this.prisma.video.create({
      data: {
        workerId,
        ...dto,
      },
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
    });
  }

  async createVideoByUserId(userId: string, dto: CreateVideoDto) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.createVideo(worker.id, dto);
  }

  async getAllVideos(
    category?: string,
    workerId?: string,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) {
      where.category = category;
    }
    if (workerId) {
      where.workerId = workerId;
    }

    const [videos, total] = await Promise.all([
      this.prisma.video.findMany({
        where,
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
      this.prisma.video.count({ where }),
    ]);

    return {
      data: videos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getVideoById(videoId: string) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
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
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    // Increment views
    await this.prisma.video.update({
      where: { id: videoId },
      data: { views: { increment: 1 } },
    });

    return {
      ...video,
      views: video.views + 1,
    };
  }

  async getMyVideos(workerId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [videos, total] = await Promise.all([
      this.prisma.video.findMany({
        where: { workerId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.video.count({ where: { workerId } }),
    ]);

    return {
      data: videos,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getMyVideosByUserId(userId: string, page: number = 1, limit: number = 10) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.getMyVideos(worker.id, page, limit);
  }

  async deleteVideo(videoId: string, workerId: string) {
    const video = await this.prisma.video.findUnique({
      where: { id: videoId },
    });

    if (!video) {
      throw new NotFoundException('Video not found');
    }

    if (video.workerId !== workerId) {
      throw new ForbiddenException('You can only delete your own videos');
    }

    await this.prisma.video.delete({
      where: { id: videoId },
    });

    return { message: 'Video deleted successfully' };
  }

  async deleteVideoByUserId(videoId: string, userId: string) {
    const worker = await this.prisma.worker.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!worker) {
      throw new NotFoundException('Worker profile not found');
    }

    return this.deleteVideo(videoId, worker.id);
  }
}


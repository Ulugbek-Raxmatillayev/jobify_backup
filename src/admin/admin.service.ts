import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WorkerProfession, RequestStatus } from '../common/types/prisma-enums';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      totalWorkers,
      totalLawyers,
      totalOtherProfessionals,
      totalRequests,
      pendingRequests,
      acceptedRequests,
      completedRequests,
      activeLegalProblems,
      totalVideos,
      totalAISessions,
    ] = await Promise.all([
      this.prisma.user.count({ where: { role: 'USER' } }),
      this.prisma.worker.count(),
      this.prisma.worker.count({ where: { profession: 'LAWYER' } }),
      this.prisma.worker.count({
        where: { profession: { not: 'LAWYER' } },
      }),
      this.prisma.jobRequest.count(),
      this.prisma.jobRequest.count({ where: { status: 'PENDING' } }),
      this.prisma.jobRequest.count({ where: { status: 'ACCEPTED' } }),
      this.prisma.jobRequest.count({ where: { status: 'COMPLETED' } }),
      this.prisma.jobRequest.count({
        where: {
          status: { in: ['PENDING', 'ACCEPTED'] },
          profession: 'LAWYER',
        },
      }),
      this.prisma.video.count(),
      this.prisma.aITutorSession.count(),
    ]);

    // Get recent activity
    const recentUsers = await this.prisma.user.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    const recentRequests = await this.prisma.jobRequest.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        worker: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    // Get requests by profession
    const requestsByProfession = await this.prisma.jobRequest.groupBy({
      by: ['profession'],
      _count: {
        id: true,
      },
    });

    // Get requests by status
    const requestsByStatus = await this.prisma.jobRequest.groupBy({
      by: ['status'],
      _count: {
        id: true,
      },
    });

    // Get user growth (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const userGrowth = await this.prisma.user.groupBy({
      by: ['createdAt'],
      where: {
        createdAt: {
          gte: sixMonthsAgo,
        },
      },
      _count: {
        id: true,
      },
    });

    return {
      overview: {
        totalUsers,
        totalWorkers,
        totalLawyers,
        totalOtherProfessionals,
        totalRequests,
        pendingRequests,
        acceptedRequests,
        completedRequests,
        activeLegalProblems,
        totalVideos,
        totalAISessions,
      },
      charts: {
        requestsByProfession: requestsByProfession.map((r) => ({
          profession: r.profession,
          count: r._count.id,
        })),
        requestsByStatus: requestsByStatus.map((r) => ({
          status: r.status,
          count: r._count.id,
        })),
        userGrowth,
      },
      recentActivity: {
        users: recentUsers,
        requests: recentRequests,
      },
    };
  }

  async assignWorkerToUser(userId: string, workerId: string) {
    // Find pending requests for the user
    const pendingRequests = await this.prisma.jobRequest.findMany({
      where: {
        userId,
        status: 'PENDING',
        workerId: null,
      },
    });

    if (pendingRequests.length === 0) {
      return { message: 'No pending requests found for this user' };
    }

    // Assign worker to the first pending request
    const updated = await this.prisma.jobRequest.update({
      where: { id: pendingRequests[0].id },
      data: { workerId, status: 'ACCEPTED' },
      include: {
        user: true,
        worker: {
          include: {
            user: true,
          },
        },
      },
    });

    return updated;
  }
}


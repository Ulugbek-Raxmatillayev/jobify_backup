import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LawsService {
  constructor(private prisma: PrismaService) {}

  async getAllLaws(category?: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const where: any = {};
    if (category) {
      where.category = category;
    }

    const [laws, total] = await Promise.all([
      this.prisma.law.findMany({
        where,
        skip,
        take: limit,
        select: {
          id: true,
          title: true,
          category: true,
          articleCount: true,
          updatedAt: true,
          createdAt: true,
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.law.count({ where }),
    ]);

    return {
      data: laws,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getLawById(lawId: string) {
    const law = await this.prisma.law.findUnique({
      where: { id: lawId },
    });

    if (!law) {
      throw new NotFoundException('Law not found');
    }

    return law;
  }

  async getCategories() {
    const categories = await this.prisma.law.findMany({
      select: {
        category: true,
      },
      distinct: ['category'],
    });

    return categories.map((c) => c.category);
  }
}


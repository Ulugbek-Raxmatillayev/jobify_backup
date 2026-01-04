import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ChatDto } from './dto/chat.dto';
import { WorkerProfession } from '../common/types/prisma-enums';

@Injectable()
export class AITutorService {
  constructor(private prisma: PrismaService) {}

  async chat(userId: string, dto: ChatDto) {
    // Generate AI response (mock implementation - replace with actual AI service)
    const aiResponse = await this.generateAIResponse(dto.question, dto.profession);

    // Find relevant videos
    const videoSuggestions = await this.findRelevantVideos(
      dto.question,
      dto.profession,
    );

    // Save session
    const session = await this.prisma.aITutorSession.create({
      data: {
        userId,
        question: dto.question,
        aiResponse,
        videoSuggestion: videoSuggestions.map((v) => v.id),
        profession: dto.profession,
      },
    });

    return {
      id: session.id,
      question: dto.question,
      aiResponse,
      videoSuggestions,
      createdAt: session.createdAt,
    };
  }

  async getUserSessions(userId: string, page: number = 1, limit: number = 10) {
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      this.prisma.aITutorSession.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.aITutorSession.count({ where: { userId } }),
    ]);

    return {
      data: sessions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  private async generateAIResponse(
    question: string,
    profession?: WorkerProfession,
  ): Promise<string> {
    // Mock AI response - Replace with actual AI service integration
    // Example: OpenAI, Anthropic, or custom AI service
    const professionContext = profession
      ? `Based on ${profession.toLowerCase()} expertise, `
      : '';

    return `${professionContext}I understand your question about "${question.substring(0, 50)}...". Based on Uzbekistan law, I can provide some general guidance. However, for specific legal advice tailored to your situation, I recommend consulting with one of our verified lawyers. Would you like me to connect you with a specialist?`;
  }

  private async findRelevantVideos(
    question: string,
    profession?: WorkerProfession,
  ) {
    const where: any = {};
    if (profession) {
      // Map profession to category
      const categoryMap: Record<WorkerProfession, string> = {
        LAWYER: 'Contract Law',
        DEVELOPER: 'Legal Tech',
        DESIGNER: 'Legal Branding',
        SMM: 'Legal Marketing',
      };
      where.category = categoryMap[profession];
    }

    // Simple keyword matching (replace with vector search or better matching)
    const keywords = question.toLowerCase().split(' ');
    const videos = await this.prisma.video.findMany({
      where,
      take: 3,
      orderBy: { views: 'desc' },
      include: {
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

    return videos;
  }
}


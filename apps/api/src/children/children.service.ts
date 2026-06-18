import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChildDto } from './dto/create-child.dto';

@Injectable()
export class ChildrenService {
  constructor(private readonly prisma: PrismaService) {}

  async createChild(parentId: string, dto: CreateChildDto) {
    const child = await this.prisma.child.create({
      data: {
        parentId,
        name: dto.name.trim(),
        grade: dto.grade,
        avatar: dto.avatar,
      },
      select: {
        id: true,
        name: true,
        grade: true,
        avatar: true,
        streakDays: true,
      },
    });

    return {
      id: child.id,
      name: child.name,
      grade: child.grade,
      avatar: child.avatar,
      streak_days: child.streakDays,
    };
  }

  async getChildren(parentId: string) {
    const { start: todayStart, end: tomorrowStart } = this.getTodayRange();
    const children = await this.prisma.child.findMany({
      where: { parentId },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        grade: true,
        streakDays: true,
        lastActive: true,
        dailySessions: {
          where: {
            completed: true,
            sessionDate: {
              gte: todayStart,
              lt: tomorrowStart,
            },
          },
          select: { id: true },
          take: 1,
        },
      },
    });

    return children.map((child) => ({
      id: child.id,
      name: child.name,
      grade: child.grade,
      streak_days: child.streakDays,
      last_active: this.formatDate(child.lastActive),
      today_completed: child.dailySessions.length > 0,
    }));
  }

  async getChildHome(parentId: string, childId: string) {
    const { start: todayStart, end: tomorrowStart } = this.getTodayRange();
    const weekStart = this.addDays(todayStart, -6);

    const child = await this.prisma.child.findUnique({
      where: { id: childId },
      select: {
        id: true,
        parentId: true,
        name: true,
        streakDays: true,
        dailySessions: {
          where: {
            sessionDate: {
              gte: weekStart,
              lt: tomorrowStart,
            },
          },
          orderBy: { sessionDate: 'asc' },
          select: {
            sessionDate: true,
            completed: true,
            durationSec: true,
            lessonId: true,
          },
        },
      },
    });

    if (!child) {
      throw new NotFoundException('Không tìm thấy hồ sơ học sinh');
    }

    if (child.parentId !== parentId) {
      throw new ForbiddenException('Bạn không có quyền truy cập hồ sơ này');
    }

    const todaySession = child.dailySessions.find(
      (session) =>
        session.sessionDate >= todayStart &&
        session.sessionDate < tomorrowStart,
    );

    return {
      child: {
        name: child.name,
        streak_days: child.streakDays,
      },
      today: {
        completed: todaySession?.completed ?? false,
        lesson_id: todaySession?.lessonId ?? null,
        lesson_title: 'Animals - Unit 3',
      },
      week: child.dailySessions.map((session) => ({
        date: this.formatDate(session.sessionDate),
        completed: session.completed,
        duration_sec: session.durationSec,
      })),
    };
  }

  private getTodayRange(): { start: Date; end: Date } {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    return {
      start,
      end: this.addDays(start, 1),
    };
  }

  private addDays(date: Date, days: number): Date {
    const nextDate = new Date(date);
    nextDate.setDate(nextDate.getDate() + days);
    return nextDate;
  }

  private formatDate(date: Date | null): string | null {
    if (!date) {
      return null;
    }

    return date.toISOString().slice(0, 10);
  }
}

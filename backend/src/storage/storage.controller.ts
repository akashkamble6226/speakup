import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  BadRequestException,
  NotFoundException,
  Param,
  Req,
  ForbiddenException,
} from '@nestjs/common';

import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseStorageService } from './supabase-storage.service.js';
import { UpdateLessonVideoDto } from './dto/update-lesson-video.dto.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';

@Controller('storage')
export class StorageController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: SupabaseStorageService,
  ) {}

  @Get('admin-check')
  @UseGuards(SupabaseAuthGuard, AdminGuard)
  checkAdminAccess() {
    return {
      success: true,
      message: 'Admin access verified successfully',
    };
  }

  @Post('lesson-upload-url')
  @UseGuards(SupabaseAuthGuard, AdminGuard)
  async createLessonUploadUrl(
    @Body() body: { lessonId: string; fileExtension: string },
  ) {
    const { lessonId, fileExtension } = body;

    if (!lessonId || !fileExtension) {
      throw new BadRequestException(
        'Lesson ID and file extension are required',
      );
    }

    const extension = fileExtension.toLowerCase();

    if (!['mp4', 'webm'].includes(extension)) {
      throw new BadRequestException('Only MP4 and WebM videos are allowed');
    }

    const lesson = await this.prisma.lessons.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.storageService.createLessonUploadUrl(lessonId, extension);
  }

  @Post('lessons/:lessonId/video')
  @UseGuards(SupabaseAuthGuard, AdminGuard)
  async updateLessonVideo(
    @Param('lessonId') lessonId: string,
    @Body() body: UpdateLessonVideoDto,
  ) {
    const lesson = await this.prisma.lessons.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.prisma.lessons.update({
      where: { id: lessonId },
      data: {
        video_url: body.videoPath,
        updated_at: new Date(),
      },
    });
  }

  @Get('lessons/:lessonId/video')
  @UseGuards(SupabaseAuthGuard, AdminGuard)
  async getLessonVideo(@Param('lessonId') lessonId: string) {
    const lesson = await this.prisma.lessons.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    if (!lesson.video_url) {
      throw new NotFoundException('No video uploaded for this lesson');
    }

    return this.storageService.createLessonViewUrl(lesson.video_url);
  }

  @Get('student/lessons/:lessonId/video')
@UseGuards(SupabaseAuthGuard)
async getStudentLessonVideo(
  @Param('lessonId') lessonId: string,
  @Req() req: AuthenticatedRequest,
) {
  // Find the logged-in student's profile
  const student = await this.prisma.users.findUnique({
    where: {
      auth_user_id: req.user.sub,
    },
  });

  if (!student) {
    throw new NotFoundException('Student profile not found');
  }

  // Find the requested lesson
  const lesson = await this.prisma.lessons.findUnique({
    where: {
      id: lessonId,
    },
    include: {
      modules: true,
    },
  });

  if (!lesson) {
    throw new NotFoundException('Lesson not found');
  }

  if (
    lesson.status !== 'PUBLISHED' ||
    lesson.modules.status !== 'PUBLISHED'
  ) {
    throw new ForbiddenException('This lesson is not available');
  }

  if (!lesson.video_url) {
    throw new NotFoundException('No video uploaded for this lesson');
  }

  // Check whether the student is enrolled in a batch
  // that belongs to this lesson's course.
  const enrollment = await this.prisma.batch_enrollments.findFirst({
    where: {
      student_id: student.id,
      status: 'ACTIVE',
      batches: {
        course_id: lesson.modules.course_id,
      },
    },
  });

  if (!enrollment) {
    throw new ForbiddenException(
      'You do not have access to this lesson',
    );
  }

  // Generate a temporary signed URL
  return this.storageService.createLessonViewUrl(lesson.video_url);
}
}


import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';

import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SupabaseStorageService } from './supabase-storage.service.js';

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
    @Body() body: {
      lessonId: string;
      fileExtension: string;
    },
  ) {
    const { lessonId, fileExtension } = body;

    if (!lessonId || !fileExtension) {
      throw new BadRequestException(
        'Lesson ID and file extension are required',
      );
    }

    const extension = fileExtension.toLowerCase();

    if (!['mp4', 'webm'].includes(extension)) {
      throw new BadRequestException(
        'Only MP4 and WebM videos are allowed',
      );
    }

    const lesson = await this.prisma.lessons.findUnique({
      where: { id: lessonId },
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return this.storageService.createLessonUploadUrl(
      lessonId,
      extension,
    );
  }
}

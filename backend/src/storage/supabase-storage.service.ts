import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'crypto';

@Injectable()
export class SupabaseStorageService {
  private supabase: SupabaseClient;
  private bucketName = 'lesson-videos';

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      throw new InternalServerErrorException(
        'Supabase Storage environment variables are missing',
      );
    }

    this.supabase = createClient(supabaseUrl, serviceRoleKey);
  }

  async createLessonUploadUrl(lessonId: string, fileExtension: string) {
    const filePath = `lessons/${lessonId}/${randomUUID()}.${fileExtension}`;

    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .createSignedUploadUrl(filePath);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return {
      path: data.path,
      token: data.token,
    };
  }

  async createLessonViewUrl(filePath: string) {
    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .createSignedUrl(filePath, 3600);

    if (error) {
      throw new InternalServerErrorException(error.message);
    }

    return {
      signedUrl: data.signedUrl,
    };
  }
}

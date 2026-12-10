import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CoursesModule } from './courses/courses.module.js';
import { ModulesModule } from './modules/modules.module.js';
import { LessonsModule } from './lessons/lessons.module.js';
import { SupabaseStorageModule } from './storage/supabase-storage.module.js';

@Module({
  imports: [
    PrismaModule,
    UsersModule,
    AuthModule,
    CoursesModule,
    ModulesModule,
    LessonsModule,
    SupabaseStorageModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}

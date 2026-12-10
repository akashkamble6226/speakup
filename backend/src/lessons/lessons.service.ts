import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class LessonsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByModule(moduleId: string) {
    return this.prisma.lessons.findMany({
      where: {
        module_id: moduleId,
      },
      orderBy: {
        sequence_number: 'asc',
      },
      select: {
        id: true,
        module_id: true,
        title: true,
        description: true,
        sequence_number: true,
        video_url: true,
        status: true,
      },
    })
  }
}
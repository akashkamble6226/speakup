import { Injectable } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service.js'

@Injectable()
export class ModulesService {
  constructor(private readonly prisma: PrismaService) {}

  async findByCourse(courseId: string) {
    return this.prisma.modules.findMany({
      where: {
        course_id: courseId,
      },
      orderBy: {
        sequence_number: 'asc',
      },
      select: {
        id: true,
        course_id: true,
        title: true,
        description: true,
        sequence_number: true,
        status: true,
      },
    })
  }
}
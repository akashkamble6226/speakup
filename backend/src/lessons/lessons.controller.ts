import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common'
import { LessonsService } from './lessons.service.js'

@Controller('modules/:moduleId/lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  findByModule(
    @Param('moduleId', ParseUUIDPipe) moduleId: string,
  ) {
    return this.lessonsService.findByModule(moduleId)
  }
}
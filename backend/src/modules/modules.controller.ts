import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
} from '@nestjs/common'
import { ModulesService } from './modules.service.js'

@Controller('courses/:courseId/modules')
export class ModulesController {
  constructor(private readonly modulesService: ModulesService) {}

  @Get()
  findByCourse(
    @Param('courseId', ParseUUIDPipe) courseId: string,
  ) {
    return this.modulesService.findByCourse(courseId)
  }
}
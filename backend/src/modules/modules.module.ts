import { Module } from '@nestjs/common'
import { PrismaModule } from '../prisma/prisma.module.js'
import { ModulesController } from './modules.controller.js'
import { ModulesService } from './modules.service.js'

@Module({
  imports: [PrismaModule],
  controllers: [ModulesController],
  providers: [ModulesService],
})
export class ModulesModule {}
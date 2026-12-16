
import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import { AdminGuard } from '../auth/admin.guard.js';

@Controller('admin/users')
@UseGuards(SupabaseAuthGuard, AdminGuard)
export class AdminUsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Patch(':userId/role')
  updateUserRole(
    @Param('userId') userId: string,
    @Body() body: { role: string },
  ) {
    return this.usersService.updateUserRole(userId, body.role);
  }
}

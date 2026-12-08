import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  ParseUUIDPipe,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service.js';
import { CreateUserDto } from '../dto/create-user.dto.js';
import { SupabaseAuthGuard } from '../auth/supabase-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-request.js';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @UseGuards(SupabaseAuthGuard)
  findMe(@Req() request: AuthenticatedRequest) {
    return this.usersService.findOrCreateFromSupabase({
      sub: request.user.sub,
      email: request.user.email,
      user_metadata: request.user.user_metadata,
    });
  }
}

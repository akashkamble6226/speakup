
import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service.js';
import { AuthenticatedRequest } from './authenticated-request.js';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (!request.user?.sub) {
      throw new UnauthorizedException('Authentication required');
    }

    const user = await this.prisma.users.findUnique({
      where: {
        auth_user_id: request.user.sub,
      },
      include: {
        user_roles: {
          include: {
            roles: true,
          },
        },
      },
    });

    if (!user) {
      throw new ForbiddenException('User profile not found');
    }

    const isAdmin = user.user_roles.some(
      (userRole) => userRole.roles.role_name === 'ADMIN',
    );

    if (!isAdmin) {
      throw new ForbiddenException('Admin access required');
    }

    return true;
  }
}

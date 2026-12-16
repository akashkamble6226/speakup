import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from '../dto/create-user.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // to link the logged in user with new profile , or if existed just return that
  

async findOrCreateFromSupabase(user: {
  sub: string;
  email?: string;
  user_metadata?: {
    name?: string;
    phone?: string;
  };
}) {
  const email = user.email;
  const name = user.user_metadata?.name;

  if (!email || !name) {
    throw new UnauthorizedException(
      'User email or name is missing from Supabase token.',
    );
  }

  return this.prisma.$transaction(async (tx) => {
    const profile = await tx.users.upsert({
      where: {
        auth_user_id: user.sub,
      },
      create: {
        auth_user_id: user.sub,
        name,
        email,
        phone: user.user_metadata?.phone ?? null,
      },
      update: {},
    });

    // Check whether the user already has a role
    const existingRoles = await tx.user_roles.findMany({
      where: {
        user_id: profile.id,
      },
    });

    // Assign STUDENT only when the user has no role
    if (existingRoles.length === 0) {
      const studentRole = await tx.roles.findUnique({
        where: {
          role_name: 'STUDENT',
        },
      });

      if (!studentRole) {
        throw new NotFoundException('STUDENT role not found');
      }

      await tx.user_roles.create({
        data: {
          user_id: profile.id,
          role_id: studentRole.id,
        },
      });
    }

    // Return profile with assigned roles
    const result = await tx.users.findUniqueOrThrow({
      where: {
        id: profile.id,
      },
      include: {
        user_roles: {
          include: {
            roles: true,
          },
        },
      },
    });

    return {
      id: result.id,
      auth_user_id: result.auth_user_id,
      name: result.name,
      email: result.email,
      phone: result.phone,
      status: result.status,
      created_at: result.created_at,
      updated_at: result.updated_at,
      roles: result.user_roles.map(
        (item) => item.roles.role_name,
      ),
    };
  });
}


async getAllUsers() {
  const users = await this.prisma.users.findMany({
    orderBy: {
      created_at: 'desc',
    },
    include: {
      user_roles: {
        include: {
          roles: true,
        },
      },
    },
  });

  return users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    status: user.status,
    created_at: user.created_at,
    roles: user.user_roles.map(
      (userRole) => userRole.roles.role_name,
    ),
  }));
}


async updateUserRole(userId: string, newRole: string) {
  // Validate the requested role
  if (!['ADMIN', 'STUDENT'].includes(newRole)) {
    throw new BadRequestException(
      'Role must be either ADMIN or STUDENT',
    );
  }

  return this.prisma.$transaction(async (tx) => {
    // Check whether the user exists
    const user = await tx.users.findUnique({
      where: { id: userId },
      include: {
        user_roles: {
          include: {
            roles: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentRoles = user.user_roles.map(
      (item) => item.roles.role_name,
    );

    // Protect the last remaining administrator
    if (
      currentRoles.includes('ADMIN') &&
      newRole === 'STUDENT'
    ) {
      const adminCount = await tx.user_roles.count({
        where: {
          roles: {
            role_name: 'ADMIN',
          },
        },
      });

      if (adminCount <= 1) {
        throw new ForbiddenException(
          'Cannot demote the last remaining administrator',
        );
      }
    }

    // Find the requested role
    const role = await tx.roles.findUnique({
      where: {
        role_name: newRole,
      },
    });

    if (!role) {
      throw new NotFoundException('Requested role not found');
    }

    // Remove all existing role assignments
    await tx.user_roles.deleteMany({
      where: {
        user_id: userId,
      },
    });

    // Assign exactly one role
    await tx.user_roles.create({
      data: {
        user_id: userId,
        role_id: role.id,
      },
    });

    return {
      message: 'User role updated successfully',
      userId,
      roles: [newRole],
    };
  });
}


}

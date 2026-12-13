import {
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

  const profile = await this.prisma.users.upsert({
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

  // Find the default STUDENT role
  const studentRole = await this.prisma.roles.findUnique({
    where: {
      role_name: 'STUDENT',
    },
  });

  if (!studentRole) {
    throw new NotFoundException('STUDENT role not found');
  }

  // Assign STUDENT role only if it is not already assigned
  await this.prisma.user_roles.upsert({
    where: {
      user_id_role_id: {
        user_id: profile.id,
        role_id: studentRole.id,
      },
    },
    create: {
      user_id: profile.id,
      role_id: studentRole.id,
    },
    update: {},
  });

  // Fetch profile with all assigned roles
  return this.prisma.users.findUnique({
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
  }).then((result) => ({
    id: result!.id,
    auth_user_id: result!.auth_user_id,
    name: result!.name,
    email: result!.email,
    phone: result!.phone,
    status: result!.status,
    created_at: result!.created_at,
    updated_at: result!.updated_at,
    roles: result!.user_roles.map((item) => item.roles.role_name),
  }));
}

}

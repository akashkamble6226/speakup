import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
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

  return this.prisma.users.upsert({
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
}

}

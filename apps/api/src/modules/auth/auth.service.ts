import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
};

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getUserFromSessionToken(
    token: string,
  ): Promise<AuthenticatedUser | null> {
    if (!token) return null;

    const session = await this.prisma.session.findUnique({
      where: { token },
      select: {
        expiresAt: true,
        user: {
          select: { id: true, email: true, name: true, image: true },
        },
      },
    });

    if (!session) return null;
    if (session.expiresAt < new Date()) return null;

    return session.user;
  }
}

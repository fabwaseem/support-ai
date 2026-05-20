import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/client/client';
import { slugify } from '../../common/utils/slugify';
import { PrismaService } from '../../prisma/prisma.service';
import type { CreateCompanyDto } from './dto/create-company.dto';
import type { UpdateCompanyDto } from './dto/update-company.dto';

const publicSelect = {
  id: true,
  name: true,
  slug: true,
  websiteUrl: true,
  logoUrl: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async list(ownerId: string) {
    return this.prisma.company.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      select: publicSelect,
    });
  }

  async create(ownerId: string, dto: CreateCompanyDto) {
    const slug = await this.uniqueSlug(slugify(dto.name));
    try {
      return await this.prisma.company.create({
        data: {
          ownerId,
          name: dto.name,
          slug,
          websiteUrl: dto.websiteUrl ?? null,
          logoUrl: dto.logoUrl ?? null,
        },
        select: publicSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException({
          code: 'COMPANY_SLUG_CONFLICT',
          message: 'Slug already exists',
        });
      }
      throw error;
    }
  }

  async findById(ownerId: string, id: string) {
    const company = await this.prisma.company.findFirst({
      where: { id, ownerId },
      select: {
        ...publicSelect,
        _count: { select: { widgets: true } },
      },
    });
    if (!company) {
      throw new NotFoundException({
        code: 'COMPANY_NOT_FOUND',
        message: 'Company not found',
      });
    }
    return company;
  }

  async update(ownerId: string, id: string, dto: UpdateCompanyDto) {
    await this.findById(ownerId, id);

    const data: Prisma.CompanyUpdateInput = {};
    if (typeof dto.name === 'string') {
      data.name = dto.name;
      data.slug = await this.uniqueSlug(slugify(dto.name), id);
    }
    if (dto.websiteUrl !== undefined) data.websiteUrl = dto.websiteUrl;
    if (dto.logoUrl !== undefined) data.logoUrl = dto.logoUrl;

    return this.prisma.company.update({
      where: { id },
      data,
      select: publicSelect,
    });
  }

  async remove(ownerId: string, id: string) {
    await this.findById(ownerId, id);
    await this.prisma.company.delete({ where: { id } });
    return { ok: true };
  }

  private async uniqueSlug(
    base: string,
    ignoreCompanyId?: string,
  ): Promise<string> {
    let slug = base || 'company';
    let i = 1;
    while (true) {
      const existing = await this.prisma.company.findFirst({
        where: {
          slug,
          ...(ignoreCompanyId ? { NOT: { id: ignoreCompanyId } } : {}),
        },
        select: { id: true },
      });
      if (!existing) return slug;
      i += 1;
      slug = `${base}-${i}`;
    }
  }
}

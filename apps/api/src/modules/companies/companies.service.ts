import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../../../generated/client/client';
import { normalizeWebsiteUrl } from '../../common/utils/normalize-url';
import { slugify } from '../../common/utils/slugify';
import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import type { ConfirmCompanyLogoDto } from './dto/confirm-company-logo.dto';
import type { CreateCompanyDto } from './dto/create-company.dto';
import type { PresignCompanyLogoDto } from './dto/presign-company-logo.dto';
import type { UpdateCompanyDto } from './dto/update-company.dto';

const publicSelect = {
  id: true,
  name: true,
  slug: true,
  websiteUrl: true,
  logoUrl: true,
  isSelected: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class CompaniesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  private async resolveLogoCompanyId(
    ownerId: string,
    dto: { companyId?: string; pending?: boolean },
  ): Promise<string | null> {
    if (dto.pending) return null;
    if (dto.companyId) {
      await this.assertOwned(ownerId, dto.companyId);
      return dto.companyId;
    }
    const current = await this.prisma.company.findFirst({
      where: { ownerId, isSelected: true },
      select: { id: true },
    });
    return current?.id ?? null;
  }

  async presignLogo(ownerId: string, dto: PresignCompanyLogoDto) {
    const companyId = await this.resolveLogoCompanyId(ownerId, dto);

    return this.storage.createPresignedLogoUpload({
      ownerId,
      companyId,
      fileName: dto.fileName,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
    });
  }

  async confirmLogo(ownerId: string, dto: ConfirmCompanyLogoDto) {
    const companyId = await this.resolveLogoCompanyId(ownerId, dto);

    this.storage.assertCompanyLogoKeyScope(
      dto.storageKey,
      ownerId,
      companyId,
    );
    await this.storage.assertObjectExists(dto.storageKey);
    const logoUrl = await this.storage.getReadUrl(dto.storageKey);

    if (companyId) {
      const existing = await this.prisma.company.findUnique({
        where: { id: companyId },
        select: { logoUrl: true },
      });
      if (existing?.logoUrl && existing.logoUrl !== logoUrl) {
        await this.storage.deleteObjectIfManaged(existing.logoUrl);
      }
      await this.prisma.company.update({
        where: { id: companyId },
        data: { logoUrl },
      });
    }

    return { logoUrl, storageKey: dto.storageKey };
  }

  async removeLogo(ownerId: string, companyId?: string) {
    const resolvedCompanyId = await this.resolveLogoCompanyId(ownerId, {
      companyId,
    });
    if (!resolvedCompanyId) {
      return { logoUrl: null };
    }

    const existing = await this.prisma.company.findUnique({
      where: { id: resolvedCompanyId },
      select: { logoUrl: true },
    });
    await this.storage.deleteObjectIfManaged(existing?.logoUrl);
    await this.prisma.company.update({
      where: { id: resolvedCompanyId },
      data: { logoUrl: null },
    });
    return { logoUrl: null };
  }

  async list(ownerId: string) {
    let companies = await this.prisma.company.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      select: publicSelect,
    });
    if (companies.length > 0 && !companies.some((c) => c.isSelected)) {
      await this.setSelected(ownerId, companies[companies.length - 1]!.id);
      companies = await this.prisma.company.findMany({
        where: { ownerId },
        orderBy: { createdAt: 'desc' },
        select: publicSelect,
      });
    }
    return companies;
  }

  async create(ownerId: string, dto: CreateCompanyDto) {
    const slug = await this.uniqueSlug(slugify(dto.name));
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.company.updateMany({
          where: { ownerId },
          data: { isSelected: false },
        });
        return tx.company.create({
          data: {
            ownerId,
            name: dto.name,
            slug,
            websiteUrl: normalizeWebsiteUrl(dto.websiteUrl),
            logoUrl: normalizeWebsiteUrl(dto.logoUrl),
            isSelected: true,
          },
          select: publicSelect,
        });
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

  async findCurrent(ownerId: string) {
    let company = await this.prisma.company.findFirst({
      where: { ownerId, isSelected: true },
      select: {
        ...publicSelect,
        _count: { select: { widgets: true } },
      },
    });
    if (company) return company;

    const fallback = await this.prisma.company.findFirst({
      where: { ownerId },
      orderBy: { createdAt: 'asc' },
      select: { id: true },
    });
    if (!fallback) {
      throw new NotFoundException({
        code: 'NO_COMPANY',
        message: 'No company found',
      });
    }
    await this.setSelected(ownerId, fallback.id);
    company = await this.prisma.company.findFirst({
      where: { ownerId, isSelected: true },
      select: {
        ...publicSelect,
        _count: { select: { widgets: true } },
      },
    });
    if (!company) {
      throw new NotFoundException({
        code: 'NO_COMPANY',
        message: 'No company found',
      });
    }
    return company;
  }

  async getSelectedCompanyId(ownerId: string): Promise<string> {
    const company = await this.findCurrent(ownerId);
    return company.id;
  }

  async select(ownerId: string, id: string) {
    await this.assertOwned(ownerId, id);
    await this.setSelected(ownerId, id);
    return this.findById(ownerId, id);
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

  async updateCurrent(ownerId: string, dto: UpdateCompanyDto) {
    const { id } = await this.findCurrent(ownerId);
    return this.update(ownerId, id, dto);
  }

  async update(ownerId: string, id: string, dto: UpdateCompanyDto) {
    await this.assertOwned(ownerId, id);

    const data: Prisma.CompanyUpdateInput = {};
    if (typeof dto.name === 'string') {
      data.name = dto.name;
      data.slug = await this.uniqueSlug(slugify(dto.name), id);
    }
    if (dto.websiteUrl !== undefined) {
      data.websiteUrl = normalizeWebsiteUrl(dto.websiteUrl);
    }
    if (dto.logoUrl !== undefined) {
      if (!dto.logoUrl) {
        const existing = await this.prisma.company.findUnique({
          where: { id },
          select: { logoUrl: true },
        });
        await this.storage.deleteObjectIfManaged(existing?.logoUrl);
        data.logoUrl = null;
      } else {
        const existing = await this.prisma.company.findUnique({
          where: { id },
          select: { logoUrl: true },
        });
        const nextLogoUrl = normalizeWebsiteUrl(dto.logoUrl);
        if (existing?.logoUrl && existing.logoUrl !== nextLogoUrl) {
          await this.storage.deleteObjectIfManaged(existing.logoUrl);
        }
        data.logoUrl = nextLogoUrl;
      }
    }

    return this.prisma.company.update({
      where: { id },
      data,
      select: publicSelect,
    });
  }

  async remove(ownerId: string, id: string) {
    const company = await this.assertOwned(ownerId, id);
    const wasSelected = company.isSelected;

    await this.prisma.company.delete({ where: { id } });

    if (wasSelected) {
      const next = await this.prisma.company.findFirst({
        where: { ownerId },
        orderBy: { createdAt: 'asc' },
        select: { id: true },
      });
      if (next) await this.setSelected(ownerId, next.id);
    }

    return { ok: true };
  }

  private async setSelected(ownerId: string, id: string) {
    await this.prisma.$transaction([
      this.prisma.company.updateMany({
        where: { ownerId },
        data: { isSelected: false },
      }),
      this.prisma.company.update({
        where: { id },
        data: { isSelected: true },
      }),
    ]);
  }

  private async assertOwned(ownerId: string, id: string) {
    const company = await this.prisma.company.findFirst({
      where: { id, ownerId },
      select: { id: true, isSelected: true },
    });
    if (!company) {
      throw new NotFoundException({
        code: 'COMPANY_NOT_FOUND',
        message: 'Company not found',
      });
    }
    return company;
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

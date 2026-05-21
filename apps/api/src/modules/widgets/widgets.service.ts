import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { nanoid } from 'nanoid';
import {
  AIModel as PrismaAIModel,
  WidgetPosition as PrismaWidgetPosition,
  type Prisma,
} from '../../../generated/client/client';
import { CompaniesService } from '../companies/companies.service';
import { PrismaService } from '../../prisma/prisma.service';
import { AIModel, WidgetPosition } from './dto/create-widget.dto';
import type { CreateWidgetDto } from './dto/create-widget.dto';
import type { UpdateWidgetDto } from './dto/update-widget.dto';

type WidgetRow = {
  id: string;
  companyId: string;
  publicKey: string;
  name: string;
  isActive: boolean;
  brandColor: string;
  position: PrismaWidgetPosition;
  welcomeMessage: string;
  placeholder: string;
  botName: string;
  botAvatarUrl: string | null;
  fontFamily: string;
  customCss: string;
  systemPrompt: string;
  model: PrismaAIModel;
  temperature: number;
  maxTokens: number;
  businessContext: string;
  ragEnabled: boolean;
  ragTopK: number;
  allowedOrigins: string[];
  installSiteUrl: string | null;
  installVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
};

const PRIVATE_HOST_RE =
  /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0|::1)/i;

@Injectable()
export class WidgetsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly companies: CompaniesService,
  ) {}

  async listForSelected(ownerId: string) {
    const companyId = await this.companies.getSelectedCompanyId(ownerId);
    return this.listByCompany(ownerId, companyId);
  }

  async createForSelected(ownerId: string, dto: CreateWidgetDto) {
    const companyId = await this.companies.getSelectedCompanyId(ownerId);
    return this.create(ownerId, companyId, dto);
  }

  async listByCompany(ownerId: string, companyId: string) {
    await this.assertCompanyOwned(ownerId, companyId);
    const rows = await this.prisma.widget.findMany({
      where: { companyId },
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.toApi(row));
  }

  async create(ownerId: string, companyId: string, dto: CreateWidgetDto) {
    await this.assertCompanyOwned(ownerId, companyId);
    const created = await this.prisma.widget.create({
      data: {
        companyId,
        publicKey: nanoid(24),
        name: dto.name,
        welcomeMessage: dto.welcomeMessage,
        brandColor: dto.brandColor,
        position: this.toPrismaPosition(dto.position),
        model: this.toPrismaModel(dto.model),
        systemPrompt: dto.systemPrompt,
      },
    });
    return this.toApi(created);
  }

  async findById(ownerId: string, id: string) {
    const widget = await this.prisma.widget.findFirst({
      where: { id, company: { ownerId } },
    });
    if (!widget) {
      throw new NotFoundException({
        code: 'WIDGET_NOT_FOUND',
        message: 'Widget not found',
      });
    }
    return this.toApi(widget);
  }

  async update(ownerId: string, id: string, dto: UpdateWidgetDto) {
    await this.findById(ownerId, id);

    const data: Prisma.WidgetUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.botName !== undefined) data.botName = dto.botName;
    if (dto.botAvatarUrl !== undefined) data.botAvatarUrl = dto.botAvatarUrl;
    if (dto.brandColor !== undefined) data.brandColor = dto.brandColor;
    if (dto.position !== undefined) {
      data.position = this.toPrismaPosition(dto.position);
    }
    if (dto.welcomeMessage !== undefined)
      data.welcomeMessage = dto.welcomeMessage;
    if (dto.placeholder !== undefined) data.placeholder = dto.placeholder;
    if (dto.systemPrompt !== undefined) data.systemPrompt = dto.systemPrompt;
    if (dto.model !== undefined) data.model = this.toPrismaModel(dto.model);
    if (dto.temperature !== undefined) data.temperature = dto.temperature;
    if (dto.maxTokens !== undefined) data.maxTokens = dto.maxTokens;
    if (dto.allowedOrigins !== undefined)
      data.allowedOrigins = dto.allowedOrigins;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.businessContext !== undefined)
      data.businessContext = dto.businessContext;
    if (dto.ragEnabled !== undefined) data.ragEnabled = dto.ragEnabled;
    if (dto.ragTopK !== undefined) data.ragTopK = dto.ragTopK;
    if (dto.fontFamily !== undefined) data.fontFamily = dto.fontFamily;
    if (dto.customCss !== undefined) data.customCss = dto.customCss;

    const updated = await this.prisma.widget.update({
      where: { id },
      data,
    });
    return this.toApi(updated);
  }

  async remove(ownerId: string, id: string) {
    await this.findById(ownerId, id);
    await this.prisma.widget.delete({ where: { id } });
    return { ok: true };
  }

  async verifyInstall(ownerId: string, id: string, url: string) {
    const widget = await this.findById(ownerId, id);
    const parsed = new URL(url);

    if (!['http:', 'https:'].includes(parsed.protocol)) {
      throw new ForbiddenException({
        code: 'INVALID_URL',
        message: 'Only http/https URLs are allowed',
      });
    }
    if (PRIVATE_HOST_RE.test(parsed.hostname)) {
      throw new ForbiddenException({
        code: 'PRIVATE_URL_NOT_ALLOWED',
        message: 'Cannot verify against private or localhost addresses',
      });
    }

    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: AbortSignal.timeout(8000),
      });
      const html = await res.text();
      const installed = this.htmlContainsWidgetScript(
        html,
        widget.publicKey,
      );
      const finalUrl = res.url;
      const verifiedAt = installed ? new Date() : null;

      await this.prisma.widget.update({
        where: { id },
        data: {
          installSiteUrl: finalUrl,
          installVerifiedAt: verifiedAt,
        },
      });

      return {
        installed,
        finalUrl,
        statusCode: res.status,
        installSiteUrl: finalUrl,
        installVerifiedAt: verifiedAt?.toISOString() ?? null,
        error: installed
          ? undefined
          : ('SCRIPT_NOT_FOUND' as const),
      };
    } catch {
      return {
        installed: false,
        error: 'FETCH_FAILED' as const,
        installSiteUrl: null,
        installVerifiedAt: null,
      };
    }
  }

  private htmlContainsWidgetScript(html: string, publicKey: string): boolean {
    if (!html.includes('widget.js')) return false;
    const escaped = publicKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(
      `data-widget-id=["']${escaped}["']`,
      'i',
    ).test(html);
  }

  private async assertCompanyOwned(ownerId: string, companyId: string) {
    const company = await this.prisma.company.findFirst({
      where: { id: companyId, ownerId },
      select: { id: true },
    });
    if (!company) {
      throw new NotFoundException({
        code: 'COMPANY_NOT_FOUND',
        message: 'Company not found',
      });
    }
  }

  private toPrismaPosition(p: WidgetPosition): PrismaWidgetPosition {
    return p === WidgetPosition.BottomLeft
      ? PrismaWidgetPosition.bottom_left
      : PrismaWidgetPosition.bottom_right;
  }

  private toPrismaModel(m: AIModel): PrismaAIModel {
    if (m === AIModel.GPT4O) return PrismaAIModel.gpt_4o;
    if (m === AIModel.GPT35) return PrismaAIModel.gpt_3_5_turbo;
    return PrismaAIModel.gpt_4o_mini;
  }

  private toApi(widget: WidgetRow) {
    return {
      id: widget.id,
      companyId: widget.companyId,
      publicKey: widget.publicKey,
      name: widget.name,
      isActive: widget.isActive,
      brandColor: widget.brandColor,
      position:
        widget.position === PrismaWidgetPosition.bottom_left
          ? WidgetPosition.BottomLeft
          : WidgetPosition.BottomRight,
      welcomeMessage: widget.welcomeMessage,
      placeholder: widget.placeholder,
      botName: widget.botName,
      botAvatarUrl: widget.botAvatarUrl,
      fontFamily: widget.fontFamily,
      customCss: widget.customCss,
      systemPrompt: widget.systemPrompt,
      model:
        widget.model === PrismaAIModel.gpt_4o
          ? AIModel.GPT4O
          : widget.model === PrismaAIModel.gpt_3_5_turbo
            ? AIModel.GPT35
            : AIModel.GPT4OMini,
      temperature: widget.temperature,
      maxTokens: widget.maxTokens,
      businessContext: widget.businessContext,
      ragEnabled: widget.ragEnabled,
      ragTopK: widget.ragTopK,
      allowedOrigins: widget.allowedOrigins,
      installSiteUrl: widget.installSiteUrl,
      installVerifiedAt: widget.installVerifiedAt?.toISOString() ?? null,
      createdAt: widget.createdAt,
      updatedAt: widget.updatedAt,
    };
  }
}

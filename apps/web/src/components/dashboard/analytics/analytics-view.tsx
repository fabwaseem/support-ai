"use client";

import Link from "next/link";
import type { Route } from "next";
import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BookOpen,
  Bot,
  MessagesSquare,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Users,
  Zap,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AnalyticsOverview } from "@/types/analytics";

export const ANALYTICS_PERIODS = [7, 30, 90] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

const CHART_PRIMARY = "oklch(0.541 0.281 293.01)";
const CHART_SKY = "oklch(0.685 0.169 237.32)";
const CHART_GREEN = "oklch(0.696 0.17 162.48)";
const CHART_AMBER = "oklch(0.769 0.188 70.08)";
const CHART_PURPLE = "oklch(0.714 0.165 305.41)";

const CHART_COLORS = [
  "oklch(0.606 0.25 292.85)",
  CHART_SKY,
  CHART_GREEN,
  CHART_PURPLE,
  CHART_AMBER,
  "oklch(0.637 0.237 25.331)",
  "oklch(0.556 0 0)",
  "oklch(0.491 0.27 292.58)",
];

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 11 };
const GRID_STROKE = "var(--border)";

export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return String(n);
}

function formatDayLabel(iso: string): string {
  try {
    return format(parseISO(iso), "MMM d");
  } catch {
    return iso;
  }
}

function formatHour(hour: number): string {
  const h = hour % 24;
  if (h === 0) return "12a";
  if (h < 12) return `${h}a`;
  if (h === 12) return "12p";
  return `${h - 12}p`;
}

function TrendBadge({ value }: { value: number }) {
  if (value === 0) {
    return (
      <Badge variant="secondary" className="text-muted-foreground">
        —
      </Badge>
    );
  }
  const up = value > 0;
  return (
    <Badge
      variant="outline"
      className={cn(
        "gap-0.5 border-transparent bg-transparent px-1.5",
        up ? "text-[oklch(0.696_0.17_162.48)]" : "text-destructive",
      )}
    >
      {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
      {up ? "+" : ""}
      {value}%
    </Badge>
  );
}

function StatCard({
  label,
  value,
  sub,
  trend,
  icon,
  iconBg,
  barColor,
  progress,
  compact,
}: {
  label: string;
  value: string;
  sub: string;
  trend?: number;
  icon: React.ReactNode;
  iconBg: string;
  barColor: string;
  progress: number;
  compact?: boolean;
}) {
  return (
    <Card className="gap-3 py-4">
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-muted-foreground text-xs font-medium">{label}</p>
            <p
              className={cn(
                "text-foreground mt-0.5 font-semibold tracking-tight",
                compact ? "text-xl" : "text-2xl",
              )}
            >
              {value}
            </p>
          </div>
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{ background: iconBg }}
          >
            {icon}
          </span>
        </div>
        <div className="bg-muted h-1.5 overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, background: barColor }}
          />
        </div>
        <div className="text-muted-foreground flex items-center justify-between gap-2 text-xs">
          <span className="min-w-0 truncate">{sub}</span>
          {trend !== undefined ? <TrendBadge value={trend} /> : null}
        </div>
      </CardContent>
    </Card>
  );
}

function ChartPanel({
  title,
  subtitle,
  children,
  className,
  action,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
  action?: React.ReactNode;
}) {
  return (
    <Card className={cn("min-w-0 gap-0 overflow-hidden py-0", className)}>
      <CardHeader className="border-border border-b px-4 py-4 [.border-b]:pb-4">
        <CardTitle>{title}</CardTitle>
        {subtitle ? <CardDescription>{subtitle}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      <CardContent className="px-3 pt-4 pb-5">{children}</CardContent>
    </Card>
  );
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border-border bg-card text-card-foreground rounded-lg border px-3 py-2 shadow-md">
      <p className="text-foreground mb-1 text-xs font-semibold">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} className="text-muted-foreground text-xs" style={{ color: entry.color }}>
          {entry.name}: <strong className="text-foreground">{entry.value}</strong>
        </p>
      ))}
    </div>
  );
}

export type AnalyticsViewProps = {
  data: AnalyticsOverview;
  days: AnalyticsPeriod;
  onDaysChange: (days: AnalyticsPeriod) => void;
  scope: "company" | "widget";
  widgetId?: string;
  widgetIsActive?: boolean;
  intro: React.ReactNode;
  recentFooterHref: Route;
  recentFooterLabel: string;
};

export function AnalyticsView({
  data,
  days,
  onDaysChange,
  scope,
  widgetId,
  widgetIsActive,
  intro,
  recentFooterHref,
  recentFooterLabel,
}: AnalyticsViewProps) {
  const chartPrefix = scope === "widget" ? "w" : "c";

  const volumeData = useMemo(() => {
    return data.series.conversations.map((row, i) => ({
      date: row.date,
      label: formatDayLabel(row.date),
      conversations: row.count,
      messages:
        (data.series.messages[i]?.user ?? 0) +
        (data.series.messages[i]?.assistant ?? 0),
    }));
  }, [data]);

  const messageSplitData = useMemo(() => {
    return data.series.messages.map((row) => ({
      date: row.date,
      label: formatDayLabel(row.date),
      Visitor: row.user,
      AI: row.assistant,
    }));
  }, [data]);

  const visitorData = useMemo(() => {
    return data.series.visitors.map((row) => ({
      date: row.date,
      label: formatDayLabel(row.date),
      visitors: row.count,
    }));
  }, [data]);

  const widgetBarData = useMemo(() => {
    return [...data.byWidget]
      .sort((a, b) => b.conversations - a.conversations)
      .slice(0, 6)
      .map((w) => ({
        name: w.name.length > 18 ? `${w.name.slice(0, 16)}…` : w.name,
        conversations: w.conversations,
        messages: w.messages,
      }));
  }, [data]);

  const originData = useMemo(() => {
    if (!data.byOrigin.length) return [{ name: "No data", value: 1 }];
    return data.byOrigin.map((o) => ({
      name: o.origin.length > 28 ? `${o.origin.slice(0, 26)}…` : o.origin,
      value: o.count,
    }));
  }, [data]);

  const hourData = useMemo(() => {
    return data.byHour.map((h) => ({
      label: formatHour(h.hour),
      messages: h.count,
    }));
  }, [data]);

  const maxConversations = useMemo(
    () => Math.max(1, ...data.series.conversations.map((d) => d.count)),
    [data],
  );

  const maxMessages = useMemo(
    () =>
      Math.max(
        1,
        ...data.series.messages.map((d) => d.user + d.assistant),
      ),
    [data],
  );

  const { summary } = data;
  const periodLabel = `Last ${days} days`;
  const isWidget = scope === "widget";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {intro}
        <div
          className="bg-muted inline-flex gap-1 rounded-lg p-1"
          role="tablist"
        >
          {ANALYTICS_PERIODS.map((p) => (
            <Button
              key={p}
              type="button"
              role="tab"
              aria-selected={days === p}
              variant={days === p ? "default" : "ghost"}
              size="sm"
              className={cn(
                "h-7 min-w-10 px-3",
                days !== p && "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => onDaysChange(p)}
            >
              {p}d
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Conversations"
          value={formatCompact(summary.conversations.inPeriod)}
          sub={`${formatCompact(summary.conversations.total)} all time · ${periodLabel}`}
          trend={summary.conversations.changePercent}
          icon={<MessagesSquare size={22} color={CHART_GREEN} strokeWidth={2} />}
          iconBg="oklch(0.696 0.17 162.48 / 12%)"
          barColor={CHART_GREEN}
          progress={Math.min(
            100,
            (summary.conversations.inPeriod / maxConversations) * 100,
          )}
        />
        <StatCard
          label="Messages"
          value={formatCompact(summary.messages.inPeriod)}
          sub={`${summary.messages.userInPeriod} visitor · ${summary.messages.assistantInPeriod} AI`}
          trend={summary.messages.changePercent}
          icon={<MessagesSquare size={22} color={CHART_SKY} strokeWidth={2} />}
          iconBg="oklch(0.685 0.169 237.32 / 12%)"
          barColor={CHART_SKY}
          progress={Math.min(
            100,
            (summary.messages.inPeriod / maxMessages) * 100,
          )}
        />
        <StatCard
          label="Unique visitors"
          value={formatCompact(summary.visitors.newInPeriod)}
          sub={`${formatCompact(summary.visitors.total)} total visitors`}
          icon={<Users size={22} color={CHART_PRIMARY} strokeWidth={2} />}
          iconBg="oklch(0.541 0.281 293.01 / 12%)"
          barColor={CHART_PRIMARY}
          progress={Math.min(
            100,
            summary.visitors.total > 0
              ? (summary.visitors.newInPeriod / summary.visitors.total) * 100
              : 0,
          )}
        />
        <StatCard
          label="AI engagement"
          value={`${summary.engagementRate}%`}
          sub={`${summary.avgMessagesPerConversation} msgs / conversation avg`}
          icon={<Sparkles size={22} color={CHART_PURPLE} strokeWidth={2} />}
          iconBg="oklch(0.714 0.165 305.41 / 15%)"
          barColor={CHART_PURPLE}
          progress={summary.engagementRate}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isWidget ? (
          <StatCard
            compact
            label="Status"
            value={widgetIsActive ? "Live" : "Paused"}
            sub={widgetIsActive ? "Accepting conversations" : "Widget is paused"}
            icon={<Bot size={20} color={CHART_SKY} strokeWidth={2} />}
            iconBg="oklch(0.685 0.169 237.32 / 10%)"
            barColor={widgetIsActive ? CHART_GREEN : "oklch(0.556 0 0)"}
            progress={widgetIsActive ? 100 : 20}
          />
        ) : (
          <StatCard
            compact
            label="Widgets"
            value={`${summary.widgets.active} / ${summary.widgets.total}`}
            sub="Active / total"
            icon={<Bot size={20} color={CHART_SKY} strokeWidth={2} />}
            iconBg="oklch(0.685 0.169 237.32 / 10%)"
            barColor={CHART_SKY}
            progress={
              summary.widgets.total > 0
                ? (summary.widgets.active / summary.widgets.total) * 100
                : 0
            }
          />
        )}
        <StatCard
          compact
          label="Tokens used"
          value={formatCompact(
            summary.tokens.inPeriodIn + summary.tokens.inPeriodOut,
          )}
          sub={`In ${formatCompact(summary.tokens.inPeriodIn)} · Out ${formatCompact(summary.tokens.inPeriodOut)}`}
          icon={<Zap size={20} color={CHART_AMBER} strokeWidth={2} />}
          iconBg="oklch(0.769 0.188 70.08 / 12%)"
          barColor={CHART_AMBER}
          progress={Math.min(
            100,
            ((summary.tokens.inPeriodIn + summary.tokens.inPeriodOut) / 50_000) *
              100,
          )}
        />
        <StatCard
          compact
          label="Attachments"
          value={formatCompact(summary.attachments.inPeriod)}
          sub={`${summary.handoffs.inPeriod} handoffs in period`}
          icon={<MessagesSquare size={20} color={CHART_GREEN} strokeWidth={2} />}
          iconBg="oklch(0.696 0.17 162.48 / 10%)"
          barColor={CHART_GREEN}
          progress={Math.min(100, summary.attachments.inPeriod * 8)}
        />
        <StatCard
          compact
          label="Knowledge base"
          value={formatCompact(summary.knowledge.ready)}
          sub={`${summary.knowledge.total} docs · ${summary.knowledge.failed} failed`}
          icon={<BookOpen size={20} color={CHART_PRIMARY} strokeWidth={2} />}
          iconBg="oklch(0.541 0.281 293.01 / 12%)"
          barColor={CHART_PRIMARY}
          progress={
            summary.knowledge.total > 0
              ? (summary.knowledge.ready / summary.knowledge.total) * 100
              : 0
          }
        />
      </div>

      <ChartPanel
        title="Conversation & message volume"
        subtitle={periodLabel}
        className="col-span-full"
      >
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={volumeData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`${chartPrefix}-convGrad`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_GREEN} stopOpacity={0.35} />
                <stop offset="100%" stopColor={CHART_GREEN} stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`${chartPrefix}-msgGrad`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={CHART_PRIMARY} stopOpacity={0.3} />
                <stop offset="100%" stopColor={CHART_PRIMARY} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke={GRID_STROKE} strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip content={<ChartTooltip />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
            <Area
              type="monotone"
              dataKey="conversations"
              name="Conversations"
              stroke={CHART_GREEN}
              fill={`url(#${chartPrefix}-convGrad)`}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="messages"
              name="Messages"
              stroke={CHART_PRIMARY}
              fill={`url(#${chartPrefix}-msgGrad)`}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartPanel title="Messages by role" subtitle="Visitor vs AI replies">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={messageSplitData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ ...AXIS_TICK, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip content={<ChartTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Area
                type="monotone"
                dataKey="Visitor"
                stackId="1"
                stroke={CHART_SKY}
                fill={CHART_SKY}
                fillOpacity={0.5}
              />
              <Area
                type="monotone"
                dataKey="AI"
                stackId="1"
                stroke={CHART_PRIMARY}
                fill={CHART_PRIMARY}
                fillOpacity={0.45}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="New visitors" subtitle="First seen in period">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={visitorData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke={GRID_STROKE} strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ ...AXIS_TICK, fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={AXIS_TICK}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="visitors"
                name="Visitors"
                stroke={CHART_PRIMARY}
                strokeWidth={2}
                dot={{ r: 2, fill: CHART_PRIMARY }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <div className={cn("grid gap-4", !isWidget && "lg:grid-cols-2")}>
        {!isWidget ? (
          <ChartPanel title="By widget" subtitle="Conversations in period">
            {widgetBarData.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                No widget activity yet
              </p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={widgetBarData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid stroke={GRID_STROKE} strokeDasharray="4 4" horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fill: "var(--foreground)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar
                    dataKey="conversations"
                    name="Conversations"
                    fill={CHART_PRIMARY}
                    radius={[0, 6, 6, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartPanel>
        ) : null}

        <ChartPanel title="Traffic sources" subtitle="Where conversations started">
          <div className="grid gap-2 md:grid-cols-[1.2fr_1fr] md:items-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={originData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {originData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <ul className="space-y-2 px-2 pb-2 md:px-4">
              {data.byOrigin.slice(0, 5).map((o, i) => (
                <li
                  key={o.origin}
                  className="grid grid-cols-[8px_1fr_auto] items-center gap-2 text-sm"
                >
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                  <span className="text-foreground truncate">{o.origin}</span>
                  <span className="text-muted-foreground font-semibold tabular-nums">
                    {o.count}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ChartPanel>
      </div>

      <ChartPanel title="Activity by hour (UTC)" subtitle="When visitors message you">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={hourData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke={GRID_STROKE} strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ ...AXIS_TICK, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={2}
            />
            <YAxis
              tick={AXIS_TICK}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar
              dataKey="messages"
              name="Messages"
              fill={CHART_PURPLE}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <Card className="gap-0 overflow-hidden py-0">
        <CardHeader className="border-border flex-row flex-wrap items-start justify-between gap-3 border-b px-4 py-4 [.border-b]:pb-4">
          <div>
            <CardTitle>Recent conversations</CardTitle>
            <CardDescription>
              {isWidget ? "Latest chats on this widget" : "Latest activity across widgets"}
            </CardDescription>
          </div>
          <Button
            variant="link"
            size="sm"
            nativeButton={false}
            className="h-auto px-0"
            render={<Link href={recentFooterHref} />}
          >
            {recentFooterLabel}
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          {data.recentConversations.length === 0 ? (
            <p className="text-muted-foreground px-4 py-8 text-center text-sm">
              No conversations yet
            </p>
          ) : (
            <ul className="divide-border divide-y">
              {data.recentConversations.map((conv) => {
                const convWidgetId = widgetId ?? conv.widgetId;
                return (
                  <li key={conv.id}>
                    <Link
                      href={
                        `/dashboard/widgets/${convWidgetId}/conversations/${conv.id}` as Route
                      }
                      className="hover:bg-accent/50 flex items-center justify-between gap-4 px-4 py-3 transition-colors"
                    >
                      <div className="min-w-0">
                        {!isWidget ? (
                          <span className="text-primary text-xs font-semibold">
                            {conv.widgetName}
                          </span>
                        ) : null}
                        <p className="text-foreground truncate text-sm">{conv.preview}</p>
                      </div>
                      <div className="text-muted-foreground shrink-0 text-right text-xs">
                        <p>{conv.messageCount} msgs</p>
                        <p>{format(parseISO(conv.updatedAt), "MMM d, h:mm a")}</p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

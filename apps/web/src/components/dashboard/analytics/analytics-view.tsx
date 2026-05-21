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
import type { AnalyticsOverview } from "@/types/analytics";

export const ANALYTICS_PERIODS = [7, 30, 90] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

const CHART_COLORS = [
  "var(--dash-primary)",
  "#0ea5e9",
  "#10b981",
  "#a78bfa",
  "#f59e0b",
  "#f43f5e",
  "#94a3b8",
  "#6366f1",
];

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
      <span className="dash-analytics-trend dash-analytics-trend--flat">—</span>
    );
  }
  const up = value > 0;
  return (
    <span
      className={cn(
        "dash-analytics-trend",
        up ? "dash-analytics-trend--up" : "dash-analytics-trend--down",
      )}
    >
      {up ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
      {up ? "+" : ""}
      {value}%
    </span>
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
}: {
  label: string;
  value: string;
  sub: string;
  trend?: number;
  icon: React.ReactNode;
  iconBg: string;
  barColor: string;
  progress: number;
}) {
  return (
    <div className="dash-panel dash-stat dash-analytics-stat">
      <div className="dash-stat-top">
        <div>
          <p className="dash-stat-label">{label}</p>
          <p className="dash-stat-value">{value}</p>
        </div>
        <span className="dash-stat-icon" style={{ background: iconBg }}>
          {icon}
        </span>
      </div>
      <div className="dash-stat-bar">
        <div
          className="dash-stat-bar-fill"
          style={{ width: `${progress}%`, background: barColor }}
        />
      </div>
      <div className="dash-stat-meta">
        <span>{sub}</span>
        {trend !== undefined ? <TrendBadge value={trend} /> : null}
      </div>
    </div>
  );
}

function ChartPanel({
  title,
  subtitle,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("dash-panel dash-analytics-chart", className)}>
      <div className="dash-analytics-chart-head">
        <div>
          <h2 className="dash-analytics-chart-title">{title}</h2>
          {subtitle ? (
            <p className="dash-analytics-chart-sub">{subtitle}</p>
          ) : null}
        </div>
      </div>
      <div className="dash-analytics-chart-body">{children}</div>
    </div>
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
    <div className="dash-analytics-tooltip">
      <p className="dash-analytics-tooltip-label">{label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }}>
          {entry.name}: <strong>{entry.value}</strong>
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
    <div className="dash-analytics">
      <div className="dash-analytics-toolbar">
        {intro}
        <div className="dash-analytics-period" role="tablist">
          {ANALYTICS_PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={days === p}
              className={cn(
                "dash-analytics-period-btn",
                days === p && "dash-analytics-period-btn--active",
              )}
              onClick={() => onDaysChange(p)}
            >
              {p}d
            </button>
          ))}
        </div>
      </div>

      <div className="dash-grid-stats dash-analytics-stats-primary">
        <StatCard
          label="Conversations"
          value={formatCompact(summary.conversations.inPeriod)}
          sub={`${formatCompact(summary.conversations.total)} all time · ${periodLabel}`}
          trend={summary.conversations.changePercent}
          icon={<MessagesSquare size={22} color="#10b981" strokeWidth={2} />}
          iconBg="rgba(16, 185, 129, 0.12)"
          barColor="#10b981"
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
          icon={<MessagesSquare size={22} color="#0ea5e9" strokeWidth={2} />}
          iconBg="rgba(14, 165, 233, 0.12)"
          barColor="#0ea5e9"
          progress={Math.min(
            100,
            (summary.messages.inPeriod / maxMessages) * 100,
          )}
        />
        <StatCard
          label="Unique visitors"
          value={formatCompact(summary.visitors.newInPeriod)}
          sub={`${formatCompact(summary.visitors.total)} total visitors`}
          icon={<Users size={22} color="#6d5efc" strokeWidth={2} />}
          iconBg="var(--dash-primary-soft)"
          barColor="var(--dash-primary)"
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
          icon={<Sparkles size={22} color="#a78bfa" strokeWidth={2} />}
          iconBg="rgba(167, 139, 250, 0.15)"
          barColor="#a78bfa"
          progress={summary.engagementRate}
        />
      </div>

      <div className="dash-grid-stats dash-analytics-stats-secondary">
        {isWidget ? (
          <StatCard
            label="Status"
            value={widgetIsActive ? "Live" : "Paused"}
            sub={widgetIsActive ? "Accepting conversations" : "Widget is paused"}
            icon={<Bot size={20} color="#0ea5e9" strokeWidth={2} />}
            iconBg="rgba(14, 165, 233, 0.1)"
            barColor={widgetIsActive ? "#10b981" : "#94a3b8"}
            progress={widgetIsActive ? 100 : 20}
          />
        ) : (
          <StatCard
            label="Widgets"
            value={`${summary.widgets.active} / ${summary.widgets.total}`}
            sub="Active / total"
            icon={<Bot size={20} color="#0ea5e9" strokeWidth={2} />}
            iconBg="rgba(14, 165, 233, 0.1)"
            barColor="#0ea5e9"
            progress={
              summary.widgets.total > 0
                ? (summary.widgets.active / summary.widgets.total) * 100
                : 0
            }
          />
        )}
        <StatCard
          label="Tokens used"
          value={formatCompact(
            summary.tokens.inPeriodIn + summary.tokens.inPeriodOut,
          )}
          sub={`In ${formatCompact(summary.tokens.inPeriodIn)} · Out ${formatCompact(summary.tokens.inPeriodOut)}`}
          icon={<Zap size={20} color="#f59e0b" strokeWidth={2} />}
          iconBg="rgba(245, 158, 11, 0.12)"
          barColor="#f59e0b"
          progress={Math.min(
            100,
            ((summary.tokens.inPeriodIn + summary.tokens.inPeriodOut) / 50_000) *
              100,
          )}
        />
        <StatCard
          label="Attachments"
          value={formatCompact(summary.attachments.inPeriod)}
          sub={`${summary.handoffs.inPeriod} handoffs in period`}
          icon={<MessagesSquare size={20} color="#10b981" strokeWidth={2} />}
          iconBg="rgba(16, 185, 129, 0.1)"
          barColor="#10b981"
          progress={Math.min(100, summary.attachments.inPeriod * 8)}
        />
        <StatCard
          label="Knowledge base"
          value={formatCompact(summary.knowledge.ready)}
          sub={`${summary.knowledge.total} docs · ${summary.knowledge.failed} failed`}
          icon={<BookOpen size={20} color="#6d5efc" strokeWidth={2} />}
          iconBg="var(--dash-primary-soft)"
          barColor="var(--dash-primary)"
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
        className="dash-analytics-chart--wide"
      >
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={volumeData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={`${chartPrefix}-convGrad`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id={`${chartPrefix}-msgGrad`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--dash-primary)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--dash-primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--dash-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--dash-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: "var(--dash-muted)", fontSize: 11 }}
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
              stroke="#10b981"
              fill={`url(#${chartPrefix}-convGrad)`}
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="messages"
              name="Messages"
              stroke="var(--dash-primary)"
              fill={`url(#${chartPrefix}-msgGrad)`}
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </ChartPanel>

      <div className="dash-analytics-grid-2">
        <ChartPanel title="Messages by role" subtitle="Visitor vs AI replies">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={messageSplitData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--dash-border)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--dash-muted)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "var(--dash-muted)", fontSize: 11 }}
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
                stroke="#0ea5e9"
                fill="#0ea5e9"
                fillOpacity={0.5}
              />
              <Area
                type="monotone"
                dataKey="AI"
                stackId="1"
                stroke="var(--dash-primary)"
                fill="var(--dash-primary)"
                fillOpacity={0.45}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="New visitors" subtitle="First seen in period">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={visitorData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--dash-border)" strokeDasharray="4 4" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: "var(--dash-muted)", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fill: "var(--dash-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={32}
              />
              <Tooltip content={<ChartTooltip />} />
              <Line
                type="monotone"
                dataKey="visitors"
                name="Visitors"
                stroke="#6d5efc"
                strokeWidth={2}
                dot={{ r: 2, fill: "#6d5efc" }}
                activeDot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <div
        className={cn(
          !isWidget && "dash-analytics-grid-2",
          isWidget && "dash-analytics-grid-1",
        )}
      >
        {!isWidget ? (
          <ChartPanel title="By widget" subtitle="Conversations in period">
            {widgetBarData.length === 0 ? (
              <p className="dash-analytics-empty">No widget activity yet</p>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart
                  data={widgetBarData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                >
                  <CartesianGrid stroke="var(--dash-border)" strokeDasharray="4 4" horizontal={false} />
                  <XAxis type="number" tick={{ fill: "var(--dash-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={100}
                    tick={{ fill: "var(--dash-text)", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="conversations" name="Conversations" fill="var(--dash-primary)" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </ChartPanel>
        ) : null}

        <ChartPanel
          title="Traffic sources"
          subtitle="Where conversations started"
        >
          <div className="dash-analytics-pie-wrap">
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
            <ul className="dash-analytics-origin-legend">
              {data.byOrigin.slice(0, 5).map((o, i) => (
                <li key={o.origin}>
                  <span
                    className="dash-analytics-origin-dot"
                    style={{ background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                  <span className="dash-analytics-origin-label">{o.origin}</span>
                  <span className="dash-analytics-origin-count">{o.count}</span>
                </li>
              ))}
            </ul>
          </div>
        </ChartPanel>
      </div>

      <ChartPanel title="Activity by hour (UTC)" subtitle="When visitors message you">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={hourData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--dash-border)" strokeDasharray="4 4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: "var(--dash-muted)", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={2}
            />
            <YAxis
              tick={{ fill: "var(--dash-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={32}
            />
            <Tooltip content={<ChartTooltip />} />
            <Bar dataKey="messages" name="Messages" fill="#a78bfa" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartPanel>

      <div className="dash-panel dash-analytics-recent">
        <div className="dash-analytics-chart-head">
          <div>
            <h2 className="dash-analytics-chart-title">Recent conversations</h2>
            <p className="dash-analytics-chart-sub">
              {isWidget ? "Latest chats on this widget" : "Latest activity across widgets"}
            </p>
          </div>
          <Link href={recentFooterHref} className="dash-analytics-link">
            {recentFooterLabel}
          </Link>
        </div>
        {data.recentConversations.length === 0 ? (
          <p className="dash-analytics-empty">No conversations yet</p>
        ) : (
          <ul className="dash-analytics-recent-list">
            {data.recentConversations.map((conv) => {
              const convWidgetId = widgetId ?? conv.widgetId;
              return (
                <li key={conv.id}>
                  <Link
                    href={
                      `/dashboard/widgets/${convWidgetId}/conversations/${conv.id}` as Route
                    }
                    className="dash-analytics-recent-item"
                  >
                    <div className="dash-analytics-recent-main">
                      {!isWidget ? (
                        <span className="dash-analytics-recent-widget">
                          {conv.widgetName}
                        </span>
                      ) : null}
                      <span className="dash-analytics-recent-preview">{conv.preview}</span>
                    </div>
                    <div className="dash-analytics-recent-meta">
                      <span>{conv.messageCount} msgs</span>
                      <span>
                        {format(parseISO(conv.updatedAt), "MMM d, h:mm a")}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

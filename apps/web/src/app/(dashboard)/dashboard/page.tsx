import Link from "next/link";
import {
  Building2,
  MessagesSquare,
  Plus,
  Sparkles,
  TrendingUp,
} from "@/lib/icons";

function StatCard({
  label,
  value,
  icon,
  barColor,
  iconBg,
  progress,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  barColor: string;
  iconBg: string;
  progress: number;
}) {
  return (
    <div className="dash-panel dash-stat">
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
        <span>— / month</span>
        <span style={{ color: "#10b981", display: "flex", alignItems: "center", gap: 4 }}>
          <TrendingUp size={14} /> —
        </span>
      </div>
    </div>
  );
}

export default function DashboardOverviewPage() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <p style={{ fontSize: 14, color: "var(--dash-muted)", margin: 0 }}>
        Monitor companies, widgets, and customer conversations.
      </p>

      <div className="dash-grid-stats">
        <StatCard
          label="Total companies"
          value="—"
          icon={<Building2 size={22} color="#6d5efc" strokeWidth={2} />}
          iconBg="var(--dash-primary-soft)"
          barColor="var(--dash-primary)"
          progress={38}
        />
        <StatCard
          label="Active widgets"
          value="—"
          icon={<Sparkles size={22} color="#0ea5e9" strokeWidth={2} />}
          iconBg="rgba(14, 165, 233, 0.12)"
          barColor="#0ea5e9"
          progress={55}
        />
        <StatCard
          label="Conversations"
          value="—"
          icon={<MessagesSquare size={22} color="#10b981" strokeWidth={2} />}
          iconBg="rgba(16, 185, 129, 0.12)"
          barColor="#10b981"
          progress={72}
        />
      </div>

      <div className="dash-grid-charts">
        <div className="dash-panel dash-chart-tall">
          <div
            style={{
              padding: "18px 22px",
              borderBottom: "1px solid var(--dash-border)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Sales report</h2>
              <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--dash-muted)" }}>
                Conversation volume over time
              </p>
            </div>
            <span
              style={{
                fontSize: 12,
                padding: "6px 14px",
                borderRadius: 999,
                border: "1px solid var(--dash-border)",
                color: "var(--dash-muted)",
              }}
            >
              Monthly
            </span>
          </div>
          <div
            style={{
              minHeight: 240,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              color: "var(--dash-muted)",
              fontSize: 14,
              padding: 32,
            }}
          >
            <MessagesSquare size={40} strokeWidth={1.5} opacity={0.35} />
            Chart data appears when you have conversations
          </div>
        </div>

        <div className="dash-panel" style={{ padding: 22 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Popular categories</h2>
          <div
            style={{
              marginTop: 24,
              height: 140,
              borderRadius: "50%",
              width: 140,
              marginInline: "auto",
              background:
                "conic-gradient(var(--dash-primary) 0 52%, #a78bfa 52% 70%, #c4b5fd 70% 85%, #e9e5ff 85% 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: "50%",
                background: "var(--dash-surface)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 600,
                color: "var(--dash-muted)",
              }}
            >
              <span style={{ fontSize: 18, color: "var(--dash-text)" }}>—</span>
              Widgets
            </div>
          </div>
        </div>
      </div>

      <div className="dash-panel" style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>Get started</h2>
        </div>
        <p style={{ margin: 0, fontSize: 14, color: "var(--dash-muted)", lineHeight: 1.6 }}>
          Create a company, configure your widget, and embed it on your site.
        </p>
        <Link href="/companies/new" className="dash-btn-primary" style={{ marginTop: 20 }}>
          <Plus size={16} />
          Create a company
        </Link>
      </div>
    </div>
  );
}

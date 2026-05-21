export function WidgetStatusPill({ active }: { active: boolean }) {
  return (
    <span
      className="dash-widget-status-pill"
      data-active={active ? "true" : "false"}
    >
      {active ? "Live" : "Paused"}
    </span>
  );
}

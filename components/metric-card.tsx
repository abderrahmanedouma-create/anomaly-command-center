import { cn } from "@/lib/utils";

type MetricCardProps = {
  label: string;
  value: string;
  tone?: "default" | "critical";
};

export function MetricCard({ label, value, tone = "default" }: MetricCardProps) {
  return (
    <div
      className={cn(
        "surface p-4",
        tone === "critical" ? "border-red-100 bg-red-50/50" : "bg-panel"
      )}
    >
      <div className="subtle-label">{label}</div>
      <div className="mt-2 text-[24px] font-semibold tracking-[-0.04em]">{value}</div>
    </div>
  );
}


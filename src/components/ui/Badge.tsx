import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  // Positive
  completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sent: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  closed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  won: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  published: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  clean: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  // Active / In Progress
  started: "bg-sky-50 text-sky-700 ring-sky-200",
  "in progress": "bg-sky-50 text-sky-700 ring-sky-200",
  sending: "bg-sky-50 text-sky-700 ring-sky-200",
  new: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  assigned: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  qualified: "bg-violet-50 text-violet-700 ring-violet-200",
  // Warning / Pending
  "not started": "bg-amber-50 text-amber-700 ring-amber-200",
  pending: "bg-amber-50 text-amber-700 ring-amber-200",
  draft: "bg-slate-100 text-slate-700 ring-slate-200",
  high: "bg-orange-50 text-orange-700 ring-orange-200",
  normal: "bg-slate-100 text-slate-700 ring-slate-200",
  low: "bg-slate-50 text-slate-600 ring-slate-200",
  // Danger
  urgent: "bg-rose-50 text-rose-700 ring-rose-200",
  failed: "bg-rose-50 text-rose-700 ring-rose-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  canceled: "bg-rose-50 text-rose-700 ring-rose-200",
  infected: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function Badge({
  value,
  className,
}: {
  value?: string | null;
  className?: string;
}) {
  if (!value) return <span className="text-slate-400">—</span>;
  const key = value.trim().toLowerCase();
  const style = STATUS_STYLES[key] || "bg-slate-100 text-slate-700 ring-slate-200";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset",
        style,
        className
      )}
    >
      {value}
    </span>
  );
}

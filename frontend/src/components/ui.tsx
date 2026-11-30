import type { ReactNode } from "react";
import type { IconType } from "react-icons";

/* ───────── Loaders ───────── */
export const Spinner = ({ className = "h-5 w-5" }: { className?: string }) => (
  <span
    className={`${className} inline-block animate-spin rounded-full border-2 border-current border-r-transparent`}
    role="status"
    aria-label="Loading"
  />
);

export const PageLoader = ({ label = "Loading..." }: { label?: string }) => (
  <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-ink-soft">
    <Spinner className="h-8 w-8 text-brand-500" />
    <p className="text-sm font-medium">{label}</p>
  </div>
);

/* ───────── Empty state ───────── */
export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: IconType;
  title: string;
  description?: string;
  action?: ReactNode;
}) => (
  <div className="flex animate-fade-up flex-col items-center justify-center px-4 py-16 text-center">
    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500">
      <Icon size={30} />
    </div>
    <h3 className="text-lg font-bold">{title}</h3>
    {description && (
      <p className="mt-1 max-w-sm text-sm text-ink-soft">{description}</p>
    )}
    {action && <div className="mt-6">{action}</div>}
  </div>
);

/* ───────── Order status badge ───────── */
const STATUS_STYLES: Record<string, string> = {
  placed: "bg-sun-100 text-sun-600",
  accepted: "bg-brand-50 text-brand-700",
  preparing: "bg-brand-100 text-brand-800",
  ready_for_rider: "bg-sky-50 text-sky-700",
  rider_assigned: "bg-violet-50 text-violet-700",
  picked_up: "bg-indigo-50 text-indigo-700",
  delivered: "bg-fresh-50 text-fresh-700",
  cancelled: "bg-red-50 text-red-700",
};

export const StatusBadge = ({ status }: { status: string }) => (
  <span className={`badge ${STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" />
    {status.replaceAll("_", " ")}
  </span>
);

/* ───────── Order progress (customer tracking) ───────── */
const STEPS = [
  { key: "placed", label: "Placed" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "ready_for_rider", label: "Ready" },
  { key: "rider_assigned", label: "Rider assigned" },
  { key: "picked_up", label: "On the way" },
  { key: "delivered", label: "Delivered" },
];

export const OrderProgress = ({ status }: { status: string }) => {
  const current = STEPS.findIndex((s) => s.key === status);
  return (
    <ol className="grid grid-cols-7 gap-1.5" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i <= current;
        return (
          <li key={step.key} className="flex flex-col gap-2">
            <span
              className={`h-1.5 rounded-full transition-colors duration-500 ${
                done ? "bg-brand-500" : "bg-line"
              }`}
            />
            <span
              className={`hidden text-[11px] font-medium leading-tight sm:block ${
                i === current ? "text-brand-700" : done ? "text-ink-soft" : "text-ink-muted"
              }`}
            >
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
};

/* ───────── Section heading ───────── */
export const SectionHeading = ({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) => (
  <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
    <div>
      {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
      <h2 className="text-xl font-bold sm:text-2xl">{title}</h2>
    </div>
    {action}
  </div>
);

export const formatINR = (n: number) =>
  `₹${Number(n || 0).toLocaleString("en-IN")}`;

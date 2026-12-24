"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import type { Delivery, IntegrationSource } from "@/lib/types";

export function IntIcon({ name, className = "size-4 shrink-0" }: { name: string; className?: string }) {
  return <img src={`/icons/int/${name}.svg`} alt="" className={className} />;
}

const marks: Record<IntegrationSource["id"], { icon: string; bg: string }> = {
  api: { icon: "api", bg: "bg-[#e1f4ef]" },
  sftp: { icon: "sftp", bg: "bg-[#eef3f8]" },
  sheet: { icon: "sheet", bg: "bg-[#fff4e5]" },
};

export function SourceMark({ id, size = "md" }: { id: IntegrationSource["id"]; size?: "md" | "lg" }) {
  const mark = marks[id];
  return (
    <span className={cn("inline-flex shrink-0 items-center justify-center rounded-[11px]", mark.bg, size === "lg" ? "size-[42px]" : "size-10")}>
      <IntIcon name={mark.icon} className="size-[22px] shrink-0" />
    </span>
  );
}

export function IntChip({ label, tone }: { label: string; tone: "green" | "muted" | "blue" | "amber" | "red" }) {
  const styles = {
    green: "bg-[#e1f4ef] text-[#236355]",
    muted: "bg-[#f6f7f7] text-[#646a6b]",
    blue: "bg-[#eef3f8] text-[#315c87]",
    amber: "bg-[#fff4e5] text-[#855211]",
    red: "bg-[#fdecec] text-[#b42318]",
  } as const;
  const dots = {
    green: "bg-[#236355]",
    muted: "bg-[#646a6b]",
    blue: "bg-[#315c87]",
    amber: "bg-[#855211]",
    red: "bg-[#b42318]",
  } as const;
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-[5px] rounded px-[7px] text-[12px] font-medium", styles[tone])}>
      <span className={cn("size-[5px] rounded-[3px]", dots[tone])} />
      {label}
    </span>
  );
}

export function sourceTone(state: IntegrationSource["state"]) {
  if (state === "Connected") return "green" as const;
  if (state === "On demand") return "blue" as const;
  return "muted" as const;
}

export function DarkButton({
  children,
  onClick,
  href,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
}) {
  const className = "inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-[#0f2a1f] px-[15px] text-sm font-medium text-white hover:bg-[#153a2b]";
  if (href) return <Link href={href} className={className}>{children}</Link>;
  return <button type={type} onClick={onClick} className={className}>{children}</button>;
}

export function LineButton({
  children,
  onClick,
  href,
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  type?: "button" | "submit";
}) {
  const className = "inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#e3e7e5] bg-white px-[15px] text-sm font-medium text-[#09090b] hover:bg-[#f8f8f8]";
  if (href) return <Link href={href} className={className}>{children}</Link>;
  return <button type={type} onClick={onClick} className={className}>{children}</button>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#162e25]">
      <IntIcon name="back" />
      {children}
    </Link>
  );
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={cn("rounded-[12px] border border-[#e3e7e5] bg-white p-5", className)}>{children}</section>;
}

export function Rows({ rows }: { rows: [string, string][] }) {
  return (
    <dl>
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-6 border-b border-[#eef1ee] py-3 text-sm last:border-0">
          <dt className="text-[#646a6b]">{label}</dt>
          <dd className="text-right font-medium text-[#09090b]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SideFacts({ icon, title, rows, tile = "bg-[#e1f4ef]" }: { icon: string; title: string; rows: [string, string][]; tile?: string }) {
  return (
    <aside className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
      <span className={cn("inline-flex size-[42px] items-center justify-center rounded-[11px]", tile)}>
        <IntIcon name={icon} className="size-[22px] shrink-0" />
      </span>
      <h2 className="mt-3 text-base font-medium text-[#09090b]">{title}</h2>
      <dl className="mt-3 space-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-[#646a6b]">{label}</dt>
            <dd className="text-sm font-medium text-[#09090b]">{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

export function InfoBanner({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" | "error" }) {
  const styles = {
    info: "bg-[#eef5fb] text-[#315c87]",
    warn: "bg-[#fff4e5] text-[#855211]",
    error: "bg-[#fdecec] text-[#b42318]",
  } as const;
  return (
    <p className={cn("flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm", styles[tone])}>
      <img src={tone === "info" ? "/icons/int/info.svg" : "/icons/tx/alert.svg"} alt="" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export const apiSchedules = [
  { label: "Daily at 08:00", value: "Daily · 08:00 WAT" },
  { label: "Every four hours", value: "Every 4 hours · WAT" },
  { label: "Weekly on Friday", value: "Friday · 16:00 WAT" },
];

export const sftpSchedules = [
  { label: "Daily at 06:00", value: "Daily · 06:00 WAT" },
  { label: "Every four hours", value: "Every 4 hours · WAT" },
  { label: "Weekly on Friday", value: "Friday · 16:00 WAT" },
];

export function ScheduleField({
  label,
  value,
  options,
  onChange,
  openOnMount = false,
}: {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
  openOnMount?: boolean;
}) {
  const [open, setOpen] = useState(openOnMount);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  useEffect(() => {
    setOpen(openOnMount);
  }, [openOnMount]);
  useEffect(() => {
    const close = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, []);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-[#09090b]">{label}</span>
      <div ref={ref} className="relative">
        <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen((current) => !current)} className={cn("flex h-11 w-full items-center justify-between rounded-lg border bg-white px-3 text-left text-sm text-[#09090b]", open ? "border-[#1a6849]" : "border-[#e3e7e5]")}>
          {value}
          <IntIcon name="down" className={cn("size-4", open && "rotate-180")} />
        </button>
        {open ? (
          <ul id={listId} role="listbox" className="absolute z-20 mt-1 w-full rounded-[9px] border border-[#e3e7e5] bg-white p-1 shadow-[0px_4px_12px_rgba(13,33,23,0.13)]">
            {options.map((option) => (
              <li key={option.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={option.value === value}
                  className={cn("w-full rounded-md px-3 py-2 text-left text-sm text-[#09090b] hover:bg-[#f6f7f7]", option.value === value && "bg-[#e6f2e5]")}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export function CredentialField({
  label,
  value,
  onChange,
  onOpen,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  onOpen: () => void;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-[#09090b]">{label}</span>
      <span className="relative block">
        <input className="h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3 pr-10 text-sm text-[#09090b] outline-none focus:border-[#0f2a1f]" value={value} onChange={(event) => onChange(event.target.value)} />
        <button type="button" className="absolute top-1/2 right-2 inline-flex size-7 -translate-y-1/2 items-center justify-center" aria-label={`Update ${label.toLowerCase()}`} onClick={onOpen}>
          <IntIcon name="sliders" />
        </button>
      </span>
    </label>
  );
}

export function IntField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-[#09090b]">{label}</span>
      {children}
    </label>
  );
}

export const intInputClass = "h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3 text-sm text-[#09090b] outline-none placeholder:text-[#646a6b] focus:border-[#0f2a1f]";

export function IntDialog({
  open,
  title,
  description,
  onClose,
  children,
  icon,
  width = 510,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  icon?: "alert" | "key";
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#112820]/45" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="int-dialog-title" className="relative z-10 w-full rounded-[12px] bg-white p-6 shadow-[0px_12px_32px_rgba(15,42,31,0.18)]" style={{ maxWidth: width }}>
        {icon === "alert" ? (
          <span className="mb-3 inline-flex size-9 items-center justify-center rounded-[10px] bg-[#fdecec]">
            <img src="/icons/tx/alert.svg" alt="" className="size-4" />
          </span>
        ) : null}
        {icon === "key" ? (
          <span className="mb-3 inline-flex size-9 items-center justify-center rounded-[10px] bg-[#fff0e7]">
            <IntIcon name="key" className="size-[18px]" />
          </span>
        ) : null}
        <h2 id="int-dialog-title" className="text-[18px] font-semibold text-[#09090b]">{title}</h2>
        {description ? <p className="mt-2 text-sm text-[#646a6b]">{description}</p> : null}
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function sourceHref(item: IntegrationSource) {
  if (item.id === "sheet") return "/work-records/upload";
  if (item.state === "Connected") return item.id === "api" ? "/integrations/api" : "/integrations/sftp";
  return item.id === "api" ? "/integrations/api/configure" : "/integrations/sftp/configure";
}

export function addHint(item: IntegrationSource) {
  if (item.id === "sheet") return "Use a CSV or Excel file for a one-off delivery.";
  if (item.state === "Connected") return "Connected · Manage source and delivery schedule";
  return item.body;
}

export function heldReviewCount(attention: { id: string; source: string }[]) {
  return attention.filter((item) => item.source === "Payroll sync").length;
}

export function historyRows(deliveries: Delivery[], recovered: boolean, held = 2): Delivery[] {
  const failed = deliveries.find((item) => item.id === "d3");
  const showRecovered = recovered || failed?.kind === "recovered";
  return deliveries
    .filter((item) => item.id !== "d4")
    .map((item) => {
      if (item.id === "d1") {
        if (held <= 0) return { ...item, status: "Completed", records: "All rows reviewed" };
        if (held === 1) return { ...item, status: "Needs review", records: "1 held for review" };
      }
      if (item.id === "d3" && showRecovered) {
        return { ...item, status: "Completed", kind: "recovered", records: "9 received · 9 posted", window: "12 Nov · 08:00 / Retry" };
      }
      return item;
    });
}

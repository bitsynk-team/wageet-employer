"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

export const employeeBanks = ["Access Bank", "Guaranty Trust Bank", "Zenith Bank", "United Bank for Africa"];
export const employeeDepartments = ["Operations", "People operations", "Production"];

export const payCycles = [
  { id: "november", label: "1–30 November 2026", short: "November 2026", current: true },
  { id: "october", label: "1–31 October 2026", short: "October 2026", current: false },
  { id: "september", label: "1–30 September 2026", short: "September 2026", current: false },
] as const;

export type PayCycleId = (typeof payCycles)[number]["id"];

export function EmpIcon({ name, className = "size-4 shrink-0" }: { name: string; className?: string }) {
  return <img src={`/icons/employees/${name}.svg`} alt="" className={className} />;
}

export function EmpChip({ label, tone }: { label: string; tone: "green" | "muted" | "amber" | "red" }) {
  const styles = {
    green: "bg-[#e1f4ef] text-[#236355]",
    muted: "bg-[#f4f5ef] text-[#646a6b]",
    amber: "bg-[#fff4e5] text-[#855211]",
    red: "bg-[#fceaec] text-[#a32935]",
  } as const;
  const dots = {
    green: "bg-[#236355]",
    muted: "bg-[#646a6b]",
    amber: "bg-[#855211]",
    red: "bg-[#a32935]",
  } as const;
  return (
    <span className={cn("inline-flex h-5 items-center gap-1.5 rounded px-2 text-[12px] font-medium", styles[tone])}>
      <span className={cn("size-1.5 rounded-full", dots[tone])} />
      {label}
    </span>
  );
}

export function accountTone(value: string) {
  if (value === "Missing") return "text-[#b58105]";
  return "text-[#3f3f46]";
}

export function statusTone(value: string): "green" | "muted" | "amber" | "red" {
  if (value === "Active" || value === "Successful" || value === "Verified") return "green";
  if (value === "Failed" || value === "Delivery failed") return value === "Failed" ? "red" : "amber";
  if (value === "Pending") return "amber";
  return "muted";
}

export function formatStartDate(value: string) {
  const long = value.match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
  if (long) return `${long[2]} ${long[1].slice(0, 3)} ${long[3]}`;
  const medium = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (medium) return `${medium[1]} ${medium[2].slice(0, 3)} ${medium[3]}`;
  const dmy = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (dmy) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${Number(dmy[1])} ${months[Number(dmy[2]) - 1]} ${dmy[3]}`;
  }
  return value;
}

export function cycleFromQuery(value: string | null): PayCycleId {
  if (value === "october" || value === "October") return "october";
  if (value === "september" || value === "September") return "september";
  return "november";
}

export function EmpSelect({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  widthClass = "min-w-[117px]",
  display,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
  icon?: string;
  widthClass?: string;
  display?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  return (
    <div ref={ref} className={cn("relative", widthClass)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "inline-flex h-9 w-full items-center gap-2 rounded-[7px] border bg-white px-3 text-sm font-medium text-[#112c23]",
          open ? "border-[#1a6849]" : "border-[#dfe5dd]",
        )}
      >
        {icon ? <EmpIcon name={icon} /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{display ?? value}</span>
        <EmpIcon name="chev" className={cn("size-[18px] shrink-0", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 min-w-full rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
          {options.map((option) => {
            const selected = option === value;
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    "flex h-[38px] w-full items-center rounded-[5px] px-3 text-left text-sm",
                    selected ? "bg-[#e6f2e5] text-[#1a6849]" : "text-[#162e25] hover:bg-[#f4f6f3]",
                  )}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  {option}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function EmpCycleSelect({ value, onChange }: { value: PayCycleId; onChange: (value: PayCycleId) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const current = payCycles.find((item) => item.id === value) ?? payCycles[0];

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  return (
    <div ref={ref} className="relative w-[224px] max-w-full">
      <button
        type="button"
        aria-label="Pay cycle"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((next) => !next)}
        className={cn(
          "inline-flex h-[34px] w-full items-center gap-2 rounded-[7px] border bg-white px-2.5 text-sm text-[#112c23]",
          open ? "border-[#1a6849]" : "border-[#dfe5df]",
        )}
      >
        <EmpIcon name="calendar" className="size-[13px] shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">{current.label}</span>
        <EmpIcon name="chev" className={cn("size-3.5 shrink-0", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute right-0 z-20 mt-1 w-full rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
          {payCycles.map((item) => {
            const selected = item.id === value;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn(
                    "flex h-[38px] w-full items-center rounded-[5px] px-3 text-left text-sm",
                    selected ? "bg-[#e6f2e5] text-[#1a6849]" : "text-[#162e25] hover:bg-[#f4f6f3]",
                  )}
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                >
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {selected ? (
                    <span className="ml-2 flex items-center gap-2 text-[11px] font-medium text-[#1a6849]">
                      {item.current ? "Current" : null}
                      <img src="/icons/payroll/check.svg" alt="" className="size-4" />
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function EmpBanner({
  tone,
  children,
  action,
}: {
  tone: "mint" | "amber" | "blue" | "warn";
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const styles = {
    mint: "bg-[#e7f6ee] text-[#17803d]",
    amber: "bg-[#fff4d9] text-[#80570c]",
    blue: "bg-[#eaf2f9] text-[#245c85]",
    warn: "bg-[#fff4e8] text-[#9a6700]",
  } as const;
  const icon = tone === "mint" ? "info" : tone === "blue" ? "info-blue" : "warn";
  return (
    <div className={cn("flex flex-wrap items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm", styles[tone])}>
      <p className="flex min-w-0 items-start gap-2">
        <EmpIcon name={icon} className="mt-0.5 size-4 shrink-0" />
        <span>{children}</span>
      </p>
      {action}
    </div>
  );
}

export function EmpDialog({
  title,
  description,
  onClose,
  children,
  footer,
  wide = false,
  closeButton = false,
}: {
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
  closeButton?: boolean;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close dialog" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="emp-dialog-title"
        className={cn(
          "relative z-10 max-h-[90vh] w-full overflow-auto rounded-2xl border border-[#dfe5df] bg-white shadow-xl",
          wide ? "max-w-[560px] p-5" : "max-w-[480px] p-6",
        )}
      >
        {closeButton ? (
          <button type="button" aria-label="Close" onClick={onClose} className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-md border border-[#dfe5dd]">
            <EmpIcon name="close" />
          </button>
        ) : null}
        <h2 id="emp-dialog-title" className={cn("font-semibold text-[#142e24]", closeButton ? "pr-10 text-[22px]" : "text-[22px]")}>{title}</h2>
        {description ? <p className="mt-2 text-sm text-[#52665b]">{description}</p> : null}
        <div className="mt-4">{children}</div>
        {footer ? <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}

export function EmpFieldSelect({
  value,
  options,
  onChange,
  placeholder,
  ariaLabel,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "flex h-11 w-full items-center justify-between rounded-lg border bg-white px-3 text-left text-sm",
          open ? "border-[#1a6849]" : "border-[#dce4de]",
          value ? "text-[#0f2a1f]" : "text-[#666e6d]",
        )}
      >
        <span className="truncate">{value || placeholder}</span>
        <EmpIcon name="chev" className={cn("size-[18px]", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute z-20 mt-1 w-full rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-lg">
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                className={cn("flex h-10 w-full items-center rounded-md px-3 text-left text-sm", option === value ? "bg-[#e6f2e5] text-[#1a6849]" : "hover:bg-[#f4f6f3]")}
                onClick={() => {
                  onChange(option);
                  setOpen(false);
                }}
              >
                {option}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function downloadBlob(filename: string, body: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv(filename: string, headers: string[], rows: string[][]) {
  const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell.replaceAll("\"", "\"\"")}"`).join(",")).join("\n");
  downloadBlob(filename, csv, "text/csv");
}

export function downloadPdf(filename: string, title: string, headers: string[], rows: string[][]) {
  const lines = [title, "", headers.join("  |  "), ...rows.map((row) => row.join("  |  "))];
  const content = lines.map((line, index) => `BT /F1 10 Tf 40 ${760 - index * 16} Td (${escapePdf(line)}) Tj ET`).join("\n");
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj",
    `4 0 obj << /Length ${content.length} >> stream\n${content}\nendstream endobj`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
  ];
  let offset = 9;
  const offsets = [0];
  const body = objects.map((object) => {
    offsets.push(offset);
    offset += object.length + 1;
    return object;
  }).join("\n");
  const xref = `xref\n0 6\n0000000000 65535 f \n${offsets.slice(1).map((value) => `${String(value).padStart(10, "0")} 00000 n `).join("\n")}\n`;
  const pdf = `%PDF-1.4\n${body}\n${xref}trailer << /Size 6 /Root 1 0 R >>\nstartxref\n${offset}\n%%EOF`;
  downloadBlob(filename, pdf, "application/pdf");
}

function escapePdf(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

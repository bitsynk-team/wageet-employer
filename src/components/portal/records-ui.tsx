"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

export function RecordIcon({ name, className = "size-4 shrink-0" }: { name: string; className?: string }) {
  return <img src={`/icons/records/${name}.svg`} alt="" className={className} />;
}

export function RecordHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div>
      <h1 className="text-[18px] font-medium text-[#09090b]">{title}</h1>
      {subtitle ? <p className="mt-1 text-sm text-[#646a6b]">{subtitle}</p> : null}
    </div>
  );
}

export function RecordCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 max-w-3xl rounded-[10px] border border-[#e3e7e5] bg-white p-5">
      {title ? <h2 className="text-base font-medium text-[#09090b]">{title}</h2> : null}
      {children}
    </section>
  );
}

export function RecordLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-[#eef1ee] py-3 text-sm last:border-0">
      <dt className="text-[#646a6b]">{label}</dt>
      <dd className="text-right font-medium text-[#09090b]">{value}</dd>
    </div>
  );
}

export function RecordNote({ tone = "amber", children }: { tone?: "amber" | "blue" | "red" | "green"; children: React.ReactNode }) {
  const styles = {
    amber: "bg-[#fff4e5] text-[#855211]",
    blue: "bg-[#eef3f8] text-[#315c87]",
    red: "bg-[#fdebe8] text-[#b42318]",
    green: "bg-[#e1f4ef] text-[#236355]",
  } as const;
  const icon = tone === "blue" ? "info-blue" : tone === "green" ? "check" : tone === "red" ? "error" : "info";
  return (
    <p className={cn("mt-4 flex items-start gap-2 rounded-[7px] px-3 py-2.5 text-sm", styles[tone])}>
      <RecordIcon name={icon} className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function RecordBanner({ tone = "amber", children }: { tone?: "amber" | "red" | "green"; children: React.ReactNode }) {
  const styles = {
    amber: "bg-[#fff4e5] text-[#855211]",
    red: "bg-[#fdebe8] text-[#b42318]",
    green: "bg-[#e1f4ef] text-[#236355]",
  } as const;
  return (
    <p className={cn("mt-4 flex items-start gap-2 rounded-[7px] px-3 py-2.5 text-sm", styles[tone])}>
      <RecordIcon name={tone === "green" ? "check" : tone === "red" ? "error" : "info"} className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function RecordActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-4 flex flex-wrap items-center justify-end gap-2">{children}</div>;
}

export function OutlineLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm font-medium text-[#09090b]">{children}</Link>;
}

export function DarkButton({ children, onClick, type = "button" }: { children: React.ReactNode; onClick?: () => void; type?: "button" | "submit" }) {
  return <button type={type} onClick={onClick} className="inline-flex h-9 items-center rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white">{children}</button>;
}

export function RecordChip({ value }: { value: string }) {
  const tones: Record<string, string> = {
    Confirmed: "bg-[#e1f4ef] text-[#236355]",
    Ready: "bg-[#e1f4ef] text-[#236355]",
    Received: "bg-[#e1f4ef] text-[#236355]",
    Corrected: "bg-[#f4f5ef] text-[#526459]",
    "Needs review": "bg-[#fff4e5] text-[#855211]",
    Duplicate: "bg-[#fff4e5] text-[#855211]",
    Overdue: "bg-[#fff4e5] text-[#855211]",
    "Unmatched ID": "bg-[#fdebe8] text-[#b42318]",
    "Invalid amount": "bg-[#fdebe8] text-[#b42318]",
    "Duplicate excluded": "bg-[#f4f5ef] text-[#526459]",
    Excluded: "bg-[#f4f5ef] text-[#526459]",
  };
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-[4px] px-2 text-[12px] font-medium", tones[value] ?? "bg-[#f4f5ef] text-[#526459]")}>
      <span className="size-[5px] rounded-[3px] bg-current" />
      {value}
    </span>
  );
}

export function RecordSelect({
  value,
  options,
  onChange,
  ariaLabel,
  icon,
  widthClass = "w-full",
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
          "inline-flex h-9 w-full items-center gap-2 rounded-[7px] border bg-white px-3 text-sm font-medium text-[#09090b]",
          open ? "border-[#1a6849]" : "border-[#e3e7e5]",
        )}
      >
        {icon ? <RecordIcon name={icon} /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{display ?? value}</span>
        <RecordIcon name="down" className={cn("size-4 shrink-0", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 min-w-full rounded-lg border border-[#e3e7e5] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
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
                    selected ? "bg-[#e6f2e5] text-[#1a6849]" : "text-[#09090b] hover:bg-[#f4f6f3]",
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

export function RecordFieldSelect({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  return <RecordSelect value={value} options={options} onChange={onChange} ariaLabel={ariaLabel} widthClass="w-full" />;
}

export function RecordDialog({ title, subtitle, onClose, wide, children }: { title: string; subtitle?: string; onClose: () => void; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" className={cn("relative z-10 max-h-[90vh] w-full overflow-auto rounded-[12px] bg-white p-5 shadow-xl", wide ? "max-w-[570px]" : "max-w-[520px]")}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#09090b]">{title}</h2>
            {subtitle ? <p className="mt-1 text-sm text-[#646a6b]">{subtitle}</p> : null}
          </div>
          <button type="button" aria-label="Close" className="inline-flex size-9 items-center justify-center rounded-[8px] border border-[#e3e7e5] text-[#646a6b]" onClick={onClose}>×</button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}

export function workRecordCode(employeeId: string, fallback: string) {
  const codes: Record<string, string> = { ada: "EMP001", tomi: "EMP002", ngozi: "EMP004", fatima: "EMP005" };
  return codes[employeeId] ?? fallback;
}

export function formatRecordDate(value: string) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const long = value.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (!long) return value;
  const month = months.findIndex((item) => item.toLowerCase() === long[2].slice(0, 3).toLowerCase());
  if (month < 0) return value;
  return `${Number(long[1])} ${months[month]} ${long[3]}`;
}

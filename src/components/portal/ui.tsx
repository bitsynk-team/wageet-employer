"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

export function PageIntro({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-end sm:justify-between sm:px-5">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.3px] text-[#0f2a1f] sm:text-[26px]">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#526459]">{description}</p>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function PrimaryButton({
  children,
  type = "button",
  onClick,
  className,
}: {
  children: React.ReactNode;
  type?: "button" | "submit";
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-md bg-[#0f2a1f] px-4 text-xs font-bold text-[#fffff4] hover:bg-[#163528]",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  href,
  className,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  className?: string;
}) {
  const classes = cn(
    "inline-flex h-10 items-center justify-center rounded-md border border-[#e4e4e7] bg-white px-3 text-xs font-medium text-[#14201f] hover:bg-[#f8f8f8]",
    className,
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes}>
      {children}
    </button>
  );
}

const tones: Record<string, string> = {
  Successful: "bg-[#e7f6ee] text-[#17803d]",
  Active: "bg-[#e7f6ee] text-[#17803d]",
  Verified: "bg-[#e7f6ee] text-[#17803d]",
  Connected: "bg-[#e7f6ee] text-[#17803d]",
  Completed: "bg-[#e7f6ee] text-[#17803d]",
  Confirmed: "bg-[#e7f6ee] text-[#17803d]",
  Ready: "bg-[#e7f6ee] text-[#17803d]",
  Corrected: "bg-[#e7f6ee] text-[#17803d]",
  Open: "bg-[#fbf1e0] text-[#b54708]",
  Failed: "bg-[#fdecec] text-[#d92d20]",
  Missing: "text-[#b58105]",
  "Needs review": "bg-[#fbf1e0] text-[#b54708]",
  "Unmatched ID": "bg-[#fbf1e0] text-[#b54708]",
  "Invalid amount": "bg-[#fdecec] text-[#d92d20]",
  Duplicate: "bg-[#f4f4f5] text-[#71717a]",
  Held: "bg-[#fbf1e0] text-[#b54708]",
  Pending: "bg-[#fbf1e0] text-[#b54708]",
  Invited: "bg-[#fbf1e0] text-[#b54708]",
  "Delivery failed": "bg-[#fff4e8] text-[#c2410c]",
  Inactive: "bg-[#f4f4f5] text-[#71717a]",
  Reversed: "bg-[#f3eefe] text-[#7a5af8]",
  "Not connected": "bg-[#f4f4f5] text-[#71717a]",
  Adjusted: "bg-[#eef2f6] text-[#475467]",
  "On demand": "bg-[#eef4ff] text-[#2e5aac]",
  Reopened: "bg-[#fff4e8] text-[#9a3412]",
  Resolved: "bg-[#eaf0ec] text-[#0f2a1f]",
};

export function StatusPill({ value }: { value: string }) {
  const bare = value === "Missing" || value === "Verified";
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 text-[11px] font-medium", bare ? "px-0" : "rounded-full px-2", tones[value] ?? "bg-[#f4f4f5] text-[#666e6d]")}>
      {bare ? null : <span className="size-1.5 rounded-full bg-current" />}
      {value}
    </span>
  );
}

export function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-[#0f2a1f]">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-xs text-[#b42318]">{error}</span> : null}
    </label>
  );
}

export const inputClass =
  "h-11 w-full rounded-lg border border-[#dce4de] bg-white px-3 text-sm text-[#0f2a1f] outline-none placeholder:text-[#666e6d] focus:border-[#0f2a1f]";

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  sheet = false,
  closeButton = false,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  sheet?: boolean;
  closeButton?: boolean;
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
      <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="dialog-title" className={cn("relative z-10 w-full rounded-2xl bg-white shadow-xl", sheet ? "max-w-[510px] border border-[#dfe5df] px-[25px] pt-[23px] pb-5" : closeButton ? "max-w-[480px] border border-[#dfe5df] p-6" : "max-w-lg p-5")}>
        {sheet || closeButton ? (
          <button type="button" aria-label="Close" onClick={onClose} className={cn("absolute inline-flex items-center justify-center text-[#53675e]", sheet ? "top-3 right-3 size-10" : "top-4 right-4 size-8 rounded-md border border-[#dfe5dd]")}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
        <h2 id="dialog-title" className={sheet ? "pr-8 text-[23px] leading-8 font-semibold text-[#112c23]" : closeButton ? "pr-10 text-[22px] font-semibold text-[#142e24]" : "text-lg font-semibold text-[#0f2a1f]"}>
          {title}
        </h2>
        {description ? <p className={sheet ? "mt-3 text-sm text-[#53675e]" : closeButton ? "mt-2 text-sm text-[#52665b]" : "mt-1 text-sm text-[#526459]"}>{description}</p> : null}
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

export function Menu({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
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
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e4e4e7] bg-white px-3 text-xs font-medium text-[#14201f]"
      >
        <span className="text-[#666e6d]">{label}</span>
        {value}
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute right-0 z-20 mt-1 min-w-44 rounded-lg border border-[#e4e4e7] bg-white p-1 shadow-lg">
          {options.map((option) => (
            <li key={option}>
              <button
                type="button"
                role="option"
                aria-selected={option === value}
                className={cn("w-full rounded-md px-2.5 py-2 text-left text-sm hover:bg-[#eaf0ec]", option === value && "bg-[#eaf0ec]")}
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

export function CycleSelect({
  label,
  value,
  options,
  onChange,
  variant = "cycle",
  current,
}: {
  label?: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  variant?: "cycle" | "period";
  current?: string;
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
    <div className="flex items-center gap-3">
      {label ? <span className="text-sm text-[#4e6358]">{label}</span> : null}
      <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((currentOpen) => !currentOpen)}
        className={cn(
          "inline-flex items-center rounded-[7px] border bg-white text-sm text-[#112c23]",
          variant === "cycle" ? "h-10 w-[228px] max-w-full gap-2 px-3" : "h-9 min-w-[178px] justify-between gap-2 px-3",
          open ? "border-[#1a6849]" : "border-[#dfe5dd]",
        )}
      >
        {variant === "cycle" ? <img src="/icons/payroll/calendar.svg" alt="" className="size-[18px]" /> : null}
        <span className="min-w-0 flex-1 truncate text-left">{value}</span>
        <img src="/icons/chevron-down.svg" alt="" className={cn("size-4", open && "rotate-180")} />
      </button>
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className={cn(
            "absolute right-0 z-20 mt-1 rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]",
            variant === "cycle" ? "w-[228px]" : "w-[178px]",
          )}
        >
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
                  <span className="min-w-0 flex-1 truncate">{option}</span>
                  {variant === "cycle" && selected ? (
                    <span className="ml-2 flex items-center gap-2 text-[11px] font-medium text-[#1a6849]">
                      {option === current ? "Current" : null}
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
    </div>
  );
}

const txTones: Record<string, string> = {
  Successful: "bg-[#e0f3ec] text-[#155d46]",
  Failed: "bg-[#fceaec] text-[#a32935]",
  Pending: "bg-[#fff3db] text-[#81520d]",
  Reversed: "bg-[#f2ecf9] text-[#61447c]",
  Adjusted: "bg-[#e8f1f8] text-[#355a79]",
};

export function TxStatusBadge({ value }: { value: string }) {
  return (
    <span className={cn("inline-flex h-[25px] items-center gap-1.5 rounded-[5px] px-2 text-[12px] font-medium", txTones[value] ?? "bg-[#f4f5ef] text-[#526459]")}>
      <span className="size-[5px] rounded-[3px] bg-current" />
      {value}
    </span>
  );
}

export function LedgerSelect({
  value,
  options,
  onChange,
  widthClass = "w-[178px]",
  ariaLabel,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  widthClass?: string;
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
    <div ref={ref} className={cn("relative", widthClass)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        className={cn(
          "inline-flex h-9 w-full items-center justify-between gap-2 rounded-[7px] border bg-white px-3 text-sm text-[#112c23]",
          open ? "border-[#1a6849]" : "border-[#dfe5dd]",
        )}
      >
        <span className="min-w-0 truncate">{value}</span>
        <img src="/icons/tx/chev.svg" alt="" className={cn("size-3", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 w-full min-w-[148px] rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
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

export function TxDialog({
  open,
  title,
  description,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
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
      <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="tx-dialog-title" className="relative z-10 w-full max-w-[544px] rounded-[14px] border border-[#dfe5dd] bg-white shadow-[0px_5px_16px_rgba(10,31,20,0.15)]">
        <div className="flex items-start justify-between gap-3 px-6 pt-5">
          <div>
            <h2 id="tx-dialog-title" className="text-[22px] font-semibold text-[#112c23]">{title}</h2>
            {description ? <p className="mt-1 text-sm text-[#53675e]">{description}</p> : null}
          </div>
          <button type="button" aria-label="Close" onClick={onClose} className="inline-flex size-9 shrink-0 items-center justify-center rounded-[7px] border border-[#dfe5dd] text-[#53675e]">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <div className="px-6 pt-4">{children}</div>
        {footer ? <div className="mt-4 flex justify-end gap-2 border-t border-[#dfe5dd] px-6 py-4">{footer}</div> : <div className="h-5" />}
      </div>
    </div>
  );
}

export function StatusBadge({ label, tone = "green" }: { label: string; tone?: "green" | "blue" | "amber" | "red" | "muted" }) {
  const styles = {
    green: "bg-[#e1f4ef] text-[#1a6849]",
    blue: "bg-[#eef5fb] text-[#3b6ea5]",
    amber: "bg-[#fff4e8] text-[#9a6700]",
    red: "bg-[#fdecec] text-[#a3292d]",
    muted: "bg-[#f4f5ef] text-[#526459]",
  } as const;
  const dots = {
    green: "bg-[#1a6849]",
    blue: "bg-[#3b6ea5]",
    amber: "bg-[#c2410c]",
    red: "bg-[#a3292d]",
    muted: "bg-[#526459]",
  } as const;
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded px-2 text-[11px] font-medium", styles[tone])}>
      <span className={cn("size-[5px] rounded-full", dots[tone])} />
      {label}
    </span>
  );
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="px-4 py-12 text-center">
      <p className="font-medium text-[#0f2a1f]">{title}</p>
      <p className="mt-1 text-sm text-[#526459]">{body}</p>
    </div>
  );
}

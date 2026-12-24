"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";
import { usePortal } from "@/components/portal/store";

const links = [
  { href: "/settings", label: "Profile & security", icon: "/icons/settings/user.svg", tile: "bg-[#e6f2e6]" },
  { href: "/settings/organisation", label: "Organisation", icon: "/icons/settings/org.svg", tile: "bg-[#fff0e7]" },
  { href: "/settings/payroll", label: "Payroll schedule", icon: "/icons/settings/date.svg", tile: "bg-[#ebf1fa]" },
  { href: "/settings/notifications", label: "Notifications", icon: "/icons/settings/bell.svg", tile: "bg-[#fbf1de]" },
];

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Account settings" className="rounded-[12px] bg-[#f5f7f3] p-1.5 lg:w-[192px]">
      <p className="hidden h-[45px] items-center px-[11px] text-base font-semibold text-[#142e24] lg:flex">Categories</p>
      <div className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1">
        {links.map((link) => {
          const active = link.href === "/settings/payroll" ? pathname.startsWith("/settings/payroll") : pathname === link.href || (link.href === "/settings/organisation" && pathname.startsWith("/settings/audit"));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative inline-flex h-[53px] shrink-0 items-center gap-[9px] rounded-[7px] bg-white px-2.5 text-sm whitespace-nowrap text-[#142e24]",
                active ? "font-semibold" : "font-medium",
              )}
            >
              {active ? <span className="absolute top-[13px] left-0 h-[27px] w-[3px] rounded-[2px] bg-[#226b49]" /> : null}
              <span className={cn("inline-flex size-8 items-center justify-center rounded-[10px]", link.tile)}>
                <img src={link.icon} alt="" className="size-4" />
              </span>
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function SettingsFrame({
  description,
  children,
  aside,
}: {
  description: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  const portal = usePortal();
  return (
    <div className="px-4 py-6 sm:px-7">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[29px] font-semibold tracking-[-0.4px] text-[#142e24]">Account settings</h1>
          <p className="mt-1 text-[15px] text-[#52665b]">{description}</p>
        </div>
        <span className="inline-flex h-[30px] items-center gap-1.5 rounded-[14px] bg-[#f3f5f0] px-3 text-xs font-medium text-[#52655b]">
          <img src="/icons/settings/org-chip.svg" alt="" className="size-3.5" />
          {portal.workspaceName}
        </span>
      </div>
      <div className="mt-5 h-px bg-[#e9ede8]" />
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[192px_minmax(0,1fr)]">
        <SettingsNav />
        <div className={aside ? "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_240px]" : ""}>
          <div className="min-w-0">{children}</div>
          {aside}
        </div>
      </div>
    </div>
  );
}

export function SettingsPanel({
  title,
  description,
  icon,
  tile,
  children,
}: {
  title: string;
  description?: string;
  icon?: string;
  tile?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[12px] border border-[#dce4dd] bg-white px-1.5 pt-5 pb-3">
      <div className="flex items-center gap-3 px-[13px]">
        {icon ? (
          <span className={cn("inline-flex size-[45px] items-center justify-center rounded-[10px]", tile ?? "bg-[#e6f2e6]")}>
            <img src={icon} alt="" className="size-[22px]" />
          </span>
        ) : null}
        <div>
          <h2 className="text-[22px] font-semibold text-[#142e24]">{title}</h2>
          {description ? <p className="mt-0.5 text-sm text-[#52665b]">{description}</p> : null}
        </div>
      </div>
      <div className="mx-[13px] mt-3 h-px bg-[#e9ede8]" />
      <div className="px-[13px]">{children}</div>
    </section>
  );
}

export function SettingsSelect({
  value,
  options,
  onChange,
  ariaLabel,
  widthClass = "w-[188px]",
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
  widthClass?: string;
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
          "inline-flex h-[39px] w-full items-center justify-between gap-2 rounded-[7px] border bg-white px-2.5 text-[13px] font-medium text-[#142e24]",
          open ? "border-[#1a6849]" : "border-[#dfe5dd]",
        )}
      >
        <span className="min-w-0 truncate">{value}</span>
        <img src="/icons/chevron-down.svg" alt="" className={cn("size-3.5", open && "rotate-180")} />
      </button>
      {open ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 w-full min-w-[180px] rounded-lg border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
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

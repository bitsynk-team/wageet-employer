"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "cn";

export function RoleIcon({ name, className = "size-4 shrink-0" }: { name: string; className?: string }) {
  return <img src={`/icons/roles/${name}.svg`} alt="" className={className} />;
}

export const roleQuietButton = "inline-flex h-[38px] items-center justify-center gap-2 rounded-[7px] border border-[#dfe5df] bg-white px-4 text-sm font-medium text-[#112c23]";
export const rolePrimaryButton = "inline-flex h-[38px] items-center justify-center gap-2 rounded-[7px] bg-[#112c23] px-4 text-sm font-medium text-white";
export const roleDangerButton = "inline-flex h-[38px] items-center justify-center rounded-[7px] bg-[#a3292d] px-4 text-sm font-medium text-white";
export const roleFieldClass = "h-[38px] w-full rounded-[7px] border border-[#dfe5df] bg-white px-3 text-sm text-[#112c23] outline-none placeholder:text-[#8a9a92] focus:border-[#216746]";

export function RoleBanner({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <p className="mt-4 flex items-center gap-2 rounded-[7px] bg-[#e7f2e8] px-3 py-2.5 text-sm text-[#216746]">
      <RoleIcon name="check" />
      <span className="min-w-0 flex-1">{children}</span>
      {onClose ? (
        <button type="button" aria-label="Dismiss" onClick={onClose} className="inline-flex size-6 items-center justify-center">
          <RoleIcon name="close" />
        </button>
      ) : null}
    </p>
  );
}

export function RoleError({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 rounded-[7px] bg-[#fdebe8] px-3 py-2.5 text-sm text-[#b42318]">
      <RoleIcon name="alert" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function RoleNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-4 flex items-start gap-2 rounded-[7px] bg-[#f4f6f3] px-3 py-2.5 text-sm text-[#53675e]">
      <RoleIcon name="info" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function RoleChip({ value }: { value: "Active" | "Invited" | "System role" | "Custom role" | "Protected role" }) {
  const tones = {
    Active: "bg-[#e7f2e8] text-[#216746]",
    Invited: "bg-[#fcf3dd] text-[#825514]",
    "System role": "bg-[#e7f2e8] text-[#216746]",
    "Custom role": "bg-[#f4f6f3] text-[#53675e]",
    "Protected role": "bg-[#e7f2e8] text-[#216746]",
  } as const;
  return <span className={cn("inline-flex h-[25px] items-center rounded-[6px] px-2 text-[12px] font-medium", tones[value])}>{value}</span>;
}

export function RoleAvatar({ initials }: { initials: string }) {
  const wheat = initials === "NE" || initials === "KO";
  return (
    <span className={cn("inline-flex size-8 items-center justify-center rounded-full text-xs font-medium", wheat ? "bg-[#fcf3dd] text-[#825514]" : "bg-[#e7f2e8] text-[#216746]")}>
      {initials}
    </span>
  );
}

export function RoleSelect({
  value,
  options,
  onChange,
  ariaLabel,
  defaultOpen = false,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  ariaLabel: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const shown = open || defaultOpen;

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
        aria-expanded={shown}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        className={cn("inline-flex h-[38px] w-full items-center gap-2 rounded-[7px] border bg-white px-3 text-sm text-[#112c23]", shown ? "border-[#216746]" : "border-[#dfe5df]")}
      >
        <span className="min-w-0 flex-1 truncate text-left">{value}</span>
        <RoleIcon name="down" className={cn("size-4 shrink-0", shown && "rotate-180")} />
      </button>
      {shown ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 w-full rounded-[8px] border border-[#dfe5df] bg-white p-1 shadow-[0px_8px_24px_rgba(17,44,35,0.12)]">
          {options.map((option) => {
            const selected = option === value;
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={cn("flex h-[38px] w-full items-center justify-between rounded-[5px] px-3 text-left text-sm", selected ? "bg-[#e7f2e8] text-[#112c23]" : "text-[#112c23] hover:bg-[#f4f6f3]")}
                  onClick={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                >
                  {option}
                  {selected ? <RoleIcon name="check" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function RoleSetPicker({
  sets,
  selectedIds,
  onToggle,
  defaultOpen = false,
}: {
  sets: { id: string; name: string }[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const shown = open || defaultOpen;
  const label = selectedIds.length ? sets.filter((set) => selectedIds.includes(set.id)).map((set) => set.name).join(", ") : "Choose permission sets";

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
        aria-label="Choose permission sets"
        aria-expanded={shown}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
        className={cn("inline-flex h-[38px] w-full items-center gap-2 rounded-[7px] border bg-white px-3 text-sm text-[#112c23]", shown ? "border-[#216746]" : "border-[#dfe5df]")}
      >
        <RoleIcon name="shield-sm" className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        <RoleIcon name="down" className={cn("size-4 shrink-0", shown && "rotate-180")} />
      </button>
      {shown ? (
        <ul id={listId} role="listbox" className="absolute left-0 z-20 mt-1 w-full rounded-[8px] border border-[#dfe5df] bg-white p-1 shadow-[0px_8px_24px_rgba(17,44,35,0.12)]">
          {sets.map((set) => {
            const selected = selectedIds.includes(set.id);
            return (
              <li key={set.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className="flex h-[38px] w-full items-center gap-2 rounded-[5px] px-3 text-left text-sm text-[#112c23] hover:bg-[#f4f6f3]"
                  onClick={() => onToggle(set.id)}
                >
                  <span className={cn("inline-flex size-4 items-center justify-center rounded-[3px] border", selected ? "border-[#216746] bg-[#216746]" : "border-[#dfe5df] bg-white")}>
                    {selected ? <RoleIcon name="check-white" className="size-3" /> : null}
                  </span>
                  {set.name}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export function workspaceRoles<T extends { id: string }>(roles: T[]) {
  return roles.filter((role) => role.id !== "finance");
}

export function assignableRoles<T extends { id: string }>(roles: T[]) {
  return roles.filter((role) => role.id !== "owner" && role.id !== "finance");
}

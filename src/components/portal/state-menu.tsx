"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { activeStateId, pageStateCount, pageStatesFor, type UiStateItem } from "@/lib/ui-states";
import { usePortal } from "@/components/portal/store";
import { cn } from "cn";

export function StateMenu() {
  const portal = usePortal();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const search = params.toString();
  const [open, setOpen] = useState(false);
  const page = useMemo(() => pageStatesFor(pathname, search, portal), [pathname, search, portal]);
  const count = pageStateCount(page);
  const multi = count > 1;
  const activeId = useMemo(() => activeStateId(pathname, search, portal), [pathname, search, portal]);
  const activeGroupId = page?.groups.find((group) => group.items.some((item) => item.id === activeId))?.id ?? null;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function choose(item: UiStateItem) {
    if (item.patch) portal.applyUiReview(item.patch);
    router.push(item.href);
  }

  return (
    <div className={cn("fixed bottom-4 z-40", portal.collapsed ? "left-4 lg:left-[96px]" : "left-4 lg:left-[264px]")}>
      {open ? (
        <div id="ui-state-menu" role="dialog" aria-label="UI states" className="mb-2 flex max-h-[min(70vh,560px)] w-[min(calc(100vw-2rem),300px)] flex-col overflow-hidden rounded-[12px] border border-[#dfe5df] bg-white shadow-[0px_12px_32px_rgba(15,42,31,0.18)]">
          <div className="flex items-center justify-between border-b border-[#e7e9e9] px-3 py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#162e25]">{page?.label ?? "This page"}</p>
              <p className="text-[11px] text-[#7a8a80]">{multi ? `${count} states on this screen` : "This screen has one view"}</p>
            </div>
            <button type="button" className="inline-flex size-8 items-center justify-center rounded-lg text-[#4e6358] hover:bg-[#f4f6f3]" aria-label="Collapse UI states" onClick={() => setOpen(false)}>
              <ChevronIcon />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
            {multi && page ? page.groups.map((group) => {
              const current = group.id === activeGroupId;
              return (
                <section key={group.id} className={cn("mb-2 rounded-[10px] last:mb-0", current ? "bg-[#f7faf6] p-1" : "")}>
                  <div className="flex items-center justify-between px-2 py-1">
                    <p className="text-[11px] font-medium tracking-[0.08em] text-[#7a8a80] uppercase">{group.label}</p>
                    <p className="text-[11px] text-[#7a8a80]">{group.items.length} {group.items.length === 1 ? "state" : "states"}</p>
                  </div>
                  {group.items.length > 1 ? <p className="px-2 pb-1 text-[11px] text-[#4e6358]">This functionality has different states</p> : null}
                  <div className="flex flex-col">
                    {group.items.map((item) => {
                      const active = item.id === activeId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={cn("flex h-9 items-center justify-between rounded-lg px-2 text-left text-sm", active ? "bg-[#e6f2e5] font-medium text-[#162e25]" : "text-[#162e25] hover:bg-[#f4f6f3]")}
                          onClick={() => choose(item)}
                        >
                          <span>{item.label}</span>
                          {active ? <span className="size-1.5 rounded-full bg-[#1a6849]" /> : null}
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            }) : (
              <p className="px-2 py-3 text-sm text-[#4e6358]">This screen has one designed view.</p>
            )}
          </div>
        </div>
      ) : null}
      <button
        type="button"
        className="inline-flex h-11 items-center gap-2 rounded-full border border-[#dfe5df] bg-[#0f2a1f] px-4 text-sm font-medium text-white shadow-[0px_8px_20px_rgba(15,42,31,0.22)]"
        aria-expanded={open}
        aria-controls="ui-state-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <LayersIcon />
        States
        {multi ? <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-white/15 px-1.5 text-[11px]">{count}</span> : null}
      </button>
    </div>
  );
}

function LayersIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 2.2 13.5 5 8 7.8 2.5 5 8 2.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M2.5 8 8 10.8 13.5 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.5 11 8 13.8 13.5 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M4 6.5 8 10.5 12 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

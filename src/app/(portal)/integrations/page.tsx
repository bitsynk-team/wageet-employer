"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { DarkButton, IntChip, IntIcon, SourceMark, heldReviewCount, historyRows, sourceHref, sourceTone } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";
import { cn } from "cn";

const filters = ["All sources", "Connected", "Not connected"] as const;

export default function IntegrationsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading integrations…</p>}>
      <IntegrationsCatalogue />
    </Suspense>
  );
}

function IntegrationsCatalogue() {
  const portal = usePortal();
  const params = useSearchParams();
  const filterParam = params.get("filter");
  const searchParam = params.get("search") === "1";
  const sourcesParam = params.get("sources");
  const [filter, setFilter] = useState<(typeof filters)[number]>("All sources");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    if (filterParam === "connected") setFilter("Connected");
    else if (filterParam === "offline") setFilter("Not connected");
    else setFilter("All sources");
    if (searchParam) {
      setQuery("");
      setSearchOpen(true);
    }
  }, [filterParam, searchParam]);

  useEffect(() => {
    if (!sourcesParam) return;
    portal.applyUiReview({
      integrationApi: sourcesParam === "none" || sourcesParam === "sftp" ? "Not connected" : "Connected",
      integrationSftp: sourcesParam === "all" || sourcesParam === "sftp" ? "Connected" : "Not connected",
    });
  }, [sourcesParam]);

  const scoped = useMemo(() => {
    return portal.integrations.filter((item) => {
      if (filter === "Connected") return item.state === "Connected";
      if (filter === "Not connected") return item.state === "Not connected";
      return true;
    });
  }, [filter, portal.integrations]);

  const items = scoped.filter((item) => item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const matches = portal.integrations.filter((item) => !query.trim() || item.name.toLowerCase().includes(query.trim().toLowerCase()));
  const heading = filter === "Connected" ? "Connected work record sources" : filter === "Not connected" ? "Available work record sources" : "Work record sources";
  const deliveries = historyRows(portal.deliveries, false, heldReviewCount(portal.attention));

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Integrations</h1>
          <p className="mt-1 text-sm text-[#646a6b]">Connect work records and manage payroll deductions or salary payments.</p>
        </div>
        <DarkButton href="/integrations/add">
          <IntIcon name="plus" />
          Add integration
        </DarkButton>
      </div>

      <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-fit rounded-[9px] bg-[#f6f7f7] p-1">
          {filters.map((item) => (
            <button key={item} type="button" onClick={() => setFilter(item)} className={cn("h-8 rounded-[7px] px-3 text-[13px]", filter === item ? "border border-[#e3e7e5] bg-white font-medium text-[#09090b]" : "text-[#646a6b]")}>
              {item}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-[194px]">
            <IntIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
            <input
              className="h-9 w-full rounded-lg border border-[#e3e7e5] pr-3 pl-9 text-sm outline-none placeholder:text-[#646a6b] focus:border-[#1a6849]"
              placeholder="Find a source…"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
            />
            {searchOpen ? (
              <ul className="absolute z-20 mt-1 w-full rounded-[9px] border border-[#e3e7e5] bg-white p-1 shadow-[0px_4px_12px_rgba(13,33,23,0.13)]">
                {matches.length === 0 ? <li className="px-3 py-2 text-sm text-[#646a6b]">No sources</li> : matches.map((item) => (
                  <li key={item.id}>
                    <Link href={sourceHref(item)} className="block rounded-md px-3 py-2 text-sm text-[#09090b] hover:bg-[#f6f7f7]">{item.name}</Link>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <Link href="/integrations/deliveries" className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#e3e7e5] px-[15px] text-sm font-medium text-[#09090b]">
            <IntIcon name="history" />
            Delivery history
          </Link>
        </div>
      </div>

      <h2 className="mt-6 text-[18px] font-medium text-[#09090b]">{heading}</h2>
      <p className="mt-1 text-sm text-[#646a6b]">Approved work records update earned pay during the payroll cycle.</p>
      {items.length === 0 ? (
        <div className="mt-4 rounded-[12px] bg-[#f6f7f7] px-5 py-8">
          <span className="inline-flex size-11 items-center justify-center rounded-[11px] bg-white">
            <IntIcon name="plug" className="size-[23px]" />
          </span>
          <p className="mt-4 font-medium text-[#09090b]">{filter === "Connected" ? "No connected sources" : filter === "Not connected" ? "All automated sources are connected" : "No sources"}</p>
          <p className="mt-1 text-sm text-[#646a6b]">
            {filter === "Connected"
              ? "Connect a payroll source to start receiving approved records."
              : filter === "Not connected"
                ? "Open Connected to manage a source or change its schedule."
                : "Try a different name or connection state."}
          </p>
        </div>
      ) : (
        <div className="mt-3 grid gap-4 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="flex min-h-[204px] flex-col rounded-[12px] border border-[#e3e7e5] bg-white p-4">
              <div className="flex items-start justify-between">
                <SourceMark id={item.id} size="lg" />
                <IntChip label={item.state} tone={sourceTone(item.state)} />
              </div>
              <h3 className="mt-4 text-[18px] font-medium text-[#09090b]">{item.name}</h3>
              <p className="mt-1 flex-1 text-sm text-[#646a6b]">{item.body}</p>
              <Link href={sourceHref(item)} className="mt-4 inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-[#e3e7e5] text-sm font-medium text-[#09090b] hover:bg-[#f8f8f8]">
                <IntIcon name={item.state === "Connected" ? "settings" : item.state === "On demand" ? "upload" : "link"} />
                {item.state === "Connected" ? "Manage connection" : item.state === "On demand" ? "Upload file" : "Connect"}
              </Link>
            </article>
          ))}
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="flex min-h-[112px] items-center gap-3 rounded-[12px] border border-[#dfe5df] bg-white px-4">
          <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#fff4e5]">
            <IntIcon name="sheet" className="size-[22px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-medium text-[#09090b]">Payroll deductions</h2>
            <p className="mt-1 text-sm text-[#646a6b]">Send withdrawals by API or file when your organisation pays salaries.</p>
          </div>
          <Link href="/integrations/payroll-deductions" className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#dfe5df] px-4 text-sm font-medium text-[#162e25]">View deductions</Link>
        </article>
        <article className="flex min-h-[112px] items-center gap-3 rounded-[12px] border border-[#dfe5df] bg-white px-4">
          <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#e1f4ef]">
            <IntIcon name="bank" className="size-[22px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-medium text-[#09090b]">Salary payments by Wageet</h2>
            <p className="mt-1 text-sm text-[#646a6b]">Share approved net pay by API or spreadsheet. Wageet pays the balance.</p>
          </div>
          <Link href="/integrations/salary-payments" className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#dfe5df] px-4 text-sm font-medium text-[#162e25]">Payment setup</Link>
        </article>
      </div>

      <section className="mt-4 rounded-[10px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-medium text-[#09090b]">Recent deliveries</h2>
        <p className="mt-1 text-sm text-[#646a6b]">See which records arrived and which need a closer look.</p>
        <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="rounded-[7px] bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Source", "Received (WAT)", "Records", "Status", ""].map((label) => (
                  <th key={label || "action"} className="px-2.5 py-2 font-normal first:rounded-l-[7px] last:rounded-r-[7px]">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {deliveries.map((delivery) => (
                <tr key={delivery.id} className="border-b border-dashed border-[#e3e7e5]">
                  <td className="px-2.5 py-4 text-[13px] font-medium text-[#09090b]">{delivery.source}</td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">{delivery.received}</td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">{delivery.records}</td>
                  <td className="px-2.5 py-4">
                    <IntChip label={delivery.status} tone={delivery.status === "Failed" ? "red" : delivery.status === "Needs review" ? "amber" : "green"} />
                  </td>
                  <td className="px-2.5 py-4 text-[13px] text-[#646a6b]">
                    <Link href={`/integrations/deliveries/${delivery.id}`} className="hover:text-[#09090b]">
                      {delivery.status === "Failed" ? "View issue →" : "View delivery →"}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

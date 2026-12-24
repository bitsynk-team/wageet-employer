"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import type { Transaction } from "@/lib/types";
import { LedgerSelect, TxDialog, TxStatusBadge } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";

const cycles = ["November 2026", "October 2026", "September 2026", "All pay cycles"] as const;
const statuses = ["All statuses", "Successful", "Pending", "Failed", "Reversed", "Adjusted"];
const scopes = ["Current view", "All pay cycles"];
const formats = ["CSV", "XLSX"];

export default function TransactionsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading transactions…</p>}>
      <TransactionsContent />
    </Suspense>
  );
}

function cycleFromQuery(value: string | null): (typeof cycles)[number] {
  if (value === "October" || value === "October 2026") return "October 2026";
  if (value === "September" || value === "September 2026") return "September 2026";
  if (value === "All" || value === "All pay cycles") return "All pay cycles";
  return "November 2026";
}

function TransactionsContent() {
  const portal = usePortal();
  const params = useSearchParams();
  const fundingView = params.get("type") === "Top-up" || params.get("type") === "Funding";
  const emptyLedger = params.get("empty") === "1";
  const [cycle, setCycle] = useState<(typeof cycles)[number]>(cycleFromQuery(params.get("cycle")));
  const [status, setStatus] = useState(params.get("status") && statuses.includes(params.get("status")!) ? params.get("status")! : "All statuses");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [searchOpen, setSearchOpen] = useState(params.get("search") === "1");
  const [exportOpen, setExportOpen] = useState(params.get("export") === "1");
  const [scope, setScope] = useState("Current view");
  const [format, setFormat] = useState("CSV");
  const [ready, setReady] = useState<{ filename: string; count: number; scope: string; format: string } | null>(null);
  const [exported, setExported] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCycle(cycleFromQuery(params.get("cycle")));
    const nextStatus = params.get("status");
    setStatus(nextStatus && statuses.includes(nextStatus) ? nextStatus : "All statuses");
    setQuery(params.get("q") ?? "");
    setSearchOpen(params.get("search") === "1");
    setExportOpen(params.get("export") === "1");
  }, [params]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) setSearchOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    return () => window.removeEventListener("mousedown", onPointer);
  }, []);

  const ledger = emptyLedger ? [] : portal.transactions;
  const scoped = useMemo(
    () => (cycle === "All pay cycles" ? ledger : ledger.filter((item) => item.cycle === cycle)),
    [cycle, ledger],
  );
  const withdrawals = scoped.filter((item) => item.kind === "Withdrawal");
  const topUps = scoped.filter((item) => item.kind === "Top-up");
  const failed = withdrawals.filter((item) => item.status === "Failed");
  const sourceRows = fundingView ? topUps : withdrawals;
  const rows = useMemo(
    () =>
      sourceRows.filter((item) => {
        if (status !== "All statuses" && item.status !== status) return false;
        const haystack = `${item.name} ${item.reference}`.toLowerCase();
        return haystack.includes(query.trim().toLowerCase());
      }),
    [query, sourceRows, status],
  );
  const suggestions = ledger.filter((item) => {
    if (fundingView ? item.kind !== "Top-up" : item.kind !== "Withdrawal") return false;
    const haystack = `${item.name} ${item.reference}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });
  const filtered = status !== "All statuses" || query.trim().length > 0;
  const monthName = cycle.replace(" 2026", "");
  const emptyCycle = !fundingView && cycle !== "All pay cycles" && withdrawals.length === 0 && ledger.length > 0;
  const currentExport = fundingView
    ? rows
    : filtered
      ? rows
      : scoped;
  const allExport = fundingView ? ledger.filter((item) => item.kind === "Top-up") : ledger;

  function clearFilters() {
    setStatus("All statuses");
    setQuery("");
  }

  function withdrawalLabel(count: number) {
    return `${count} ${count === 1 ? "withdrawal" : "withdrawals"}`;
  }

  function transactionLabel(count: number) {
    return `${count} ${count === 1 ? "transaction" : "transactions"}`;
  }

  function exportFile() {
    const source = scope === "All pay cycles" ? allExport : currentExport;
    if (source.length === 0) return;
    const filename = format === "CSV" ? "Acme-Foods-transactions.csv" : "Acme-Foods-transactions.xlsx";
    const header = ["Reference", "Employee or organisation", "Date", "Type", "Status", "Amount", "Fee", "Payroll impact"];
    const body = source.map((item) => [item.reference, item.name, item.requested, item.kind === "Top-up" ? "Funding" : "Withdrawal", item.status, String(item.amount), String(item.fee ?? 0), String(payrollImpact(item))]);
    const csv = [header, ...body].map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const payload = format === "CSV" ? csv : `<table><tr>${header.map((cell) => `<th>${cell}</th>`).join("")}</tr>${body.map((line) => `<tr>${line.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`;
    const blob = new Blob([payload], { type: format === "CSV" ? "text/csv" : "application/vnd.ms-excel" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
    setExported(filename);
    setReady({ filename, count: source.length, scope, format });
  }

  if (fundingView) {
    return (
      <div className="px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-[#112c23]">Funding history</h1>
            <p className="mt-1 text-sm text-[#53675e]">Track transfers into your Wageet balance.</p>
          </div>
          <button type="button" onClick={() => setExportOpen(true)} className="inline-flex h-[38px] items-center gap-2 rounded-[7px] border border-[#dfe5dd] bg-white px-3 text-sm font-medium text-[#112c23]">
            <img src="/icons/tx/download.svg" alt="" className="size-4" />
            Export top-ups
          </button>
        </div>
        <article className="mt-5 flex items-center justify-between rounded-[10px] border border-[#dfe5dd] px-4 py-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[29px] items-center justify-center rounded-lg bg-[#e3f1eb]">
              <img src="/icons/tx/in.svg" alt="" className="size-4" />
            </span>
            <div>
              <p className="text-[13px] font-medium text-[#53675e]">Funding received</p>
              <p className="text-[13px] text-[#53675e]">{topUps.length === 1 ? "1 balance top-up" : `${topUps.length} balance top-ups`}</p>
            </div>
          </div>
          <p className="text-[25px] font-semibold text-[#112c23]">{naira(topUps.reduce((sum, item) => sum + item.amount, 0))}</p>
        </article>
        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#112c23]">Balance top-ups</h2>
            <p className="text-[13px] text-[#53675e]">Amounts in NGN</p>
          </div>
          <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-center">
            <LedgerSelect ariaLabel="Pay cycle" value={cycle} options={[...cycles]} onChange={(value) => setCycle(value as (typeof cycles)[number])} />
            <LedgerSelect ariaLabel="Status" value={status} options={statuses} onChange={setStatus} widthClass="w-[148px]" />
            <SearchField
              searchRef={searchRef}
              query={query}
              placeholder="Find transfer reference"
              searchOpen={searchOpen}
              suggestions={suggestions}
              onQuery={(value) => { setQuery(value); setSearchOpen(true); }}
              onOpen={() => setSearchOpen(true)}
              onClear={() => { setQuery(""); setSearchOpen(false); }}
            />
          </div>
          <LedgerTable
            rows={rows}
            nameHeading="Organisation"
            dateHeading="Received (WAT)"
            emptyTitle={topUps.length === 0 ? `No top-ups in ${monthName}` : "No matching top-ups"}
            emptyBody={topUps.length === 0 ? "No balance top-ups were recorded for this pay cycle." : "Try another status or clear your filters to see top-ups for this pay cycle."}
            emptyAction={filtered ? { label: "Clear filters", onClick: clearFilters } : cycle !== "All pay cycles" ? { label: "View all pay cycles", onClick: () => setCycle("All pay cycles") } : undefined}
          />
        </section>
        <ExportDialogs
          open={exportOpen}
          ready={ready}
          scope={scope}
          format={format}
          currentCount={currentExport.length}
          allCount={allExport.length}
          workspace={portal.workspaceName}
          onScope={setScope}
          onFormat={setFormat}
          onClose={() => setExportOpen(false)}
          onExport={exportFile}
          onDone={() => setReady(null)}
        />
      </div>
    );
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-[#112c23]">Employee withdrawals</h1>
          <p className="mt-1 text-sm text-[#53675e]">
            {exported ? `Export ready · ${exported}` : "Track withdrawal requests and follow up on failed payouts."}
          </p>
        </div>
        {ledger.length === 0 ? null : (
          <button type="button" onClick={() => setExportOpen(true)} className="inline-flex h-[38px] items-center gap-2 rounded-[7px] border border-[#dfe5dd] bg-white px-3 text-sm font-medium text-[#112c23]">
            <img src="/icons/tx/download.svg" alt="" className="size-4" />
            Export withdrawals
          </button>
        )}
      </div>
      {ledger.length === 0 ? (
        <section className="mt-6">
          <h2 className="text-lg font-semibold text-[#112c23]">Withdrawal history</h2>
          <EmptyPanel
            icon="/icons/records/file.svg"
            title="No withdrawals yet"
            body="Employee requests will appear here. Add funds so employees can withdraw their earned pay."
            action={{ href: "/dashboard/add-funds", label: "Add funds", primary: true }}
          />
        </section>
      ) : (
        <>
          <div className="mt-5 grid gap-3 lg:grid-cols-2">
            <Stat icon="out" tint="bg-[#e3f1eb]" label="Withdrawals requested" value={naira(withdrawals.reduce((sum, item) => sum + item.amount, 0))} hint={cycle === "All pay cycles" ? `${withdrawals.length} withdrawals across both cycles` : `${withdrawals.length} withdrawals this cycle`} />
            <Stat icon="alert" tint="bg-[#fff2de]" label="Failed withdrawals" value={String(failed.length)} hint={failed.length === 0 ? `${failed.length} failed withdrawals` : `${naira(failed.reduce((sum, item) => sum + item.amount, 0))} to investigate`} hintClass={failed.length === 0 ? "text-[#53675e]" : "text-[#825514]"} />
          </div>
          <section className="mt-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#112c23]">Withdrawal history</h2>
              <p className="text-[13px] text-[#53675e]">{filtered || cycle !== "November 2026" || emptyCycle ? withdrawalLabel(rows.length) : "Amounts in NGN"}</p>
            </div>
            <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-center">
              <LedgerSelect ariaLabel="Pay cycle" value={cycle} options={[...cycles]} onChange={(value) => setCycle(value as (typeof cycles)[number])} />
              {emptyCycle ? null : <LedgerSelect ariaLabel="Status" value={status} options={statuses} onChange={setStatus} widthClass="w-[148px]" />}
              {emptyCycle ? null : (
                <SearchField
                  searchRef={searchRef}
                  query={query}
                  placeholder="Find employee or reference"
                  searchOpen={searchOpen}
                  suggestions={suggestions}
                  onQuery={(value) => { setQuery(value); setSearchOpen(true); }}
                  onOpen={() => setSearchOpen(true)}
                  onClear={() => { setQuery(""); setSearchOpen(false); }}
                />
              )}
            </div>
            <LedgerTable
              rows={rows}
              nameHeading="Employee"
              dateHeading="Requested (WAT)"
              emptyTitle={emptyCycle ? `No withdrawals in ${monthName}` : "No matching withdrawals"}
              emptyBody={emptyCycle ? "No employees requested a withdrawal during this pay cycle. Choose another cycle to see earlier requests." : query.trim() ? "Choose another filter or clear your search to see more withdrawals." : "Try another status or clear your filters to see withdrawals for this pay cycle."}
              emptyAction={emptyCycle ? { label: "View all pay cycles", onClick: () => setCycle("All pay cycles") } : filtered ? { label: "Clear filters", onClick: clearFilters } : undefined}
              emptyIcon={emptyCycle ? "/icons/records/clock.svg" : "/icons/records/search.svg"}
            />
          </section>
        </>
      )}
      <ExportDialogs
        open={exportOpen}
        ready={ready}
        scope={scope}
        format={format}
        currentCount={currentExport.length}
        allCount={allExport.length}
        workspace={portal.workspaceName}
        onScope={setScope}
        onFormat={setFormat}
        onClose={() => setExportOpen(false)}
        onExport={exportFile}
        onDone={() => setReady(null)}
      />
    </div>
  );
}

function payrollImpact(item: Transaction) {
  if (item.status === "Successful") return item.amount;
  if (item.status === "Adjusted") return item.amount - 1000;
  return 0;
}

function Stat({ icon, tint, label, value, hint, hintClass = "text-[#53675e]" }: { icon: string; tint: string; label: string; value: string; hint: string; hintClass?: string }) {
  return (
    <article className="rounded-[10px] border border-[#dfe5dd] px-4 py-3">
      <div className="flex items-start justify-between">
        <p className="text-[13px] font-medium text-[#53675e]">{label}</p>
        <span className={`inline-flex size-[29px] items-center justify-center rounded-lg ${tint}`}>
          <img src={`/icons/tx/${icon}.svg`} alt="" className="size-4" />
        </span>
      </div>
      <p className="mt-1 text-[25px] leading-9 font-semibold text-[#112c23]">{value}</p>
      <p className={`mt-1 text-[13px] ${hintClass}`}>{hint}</p>
    </article>
  );
}

function SearchField({
  searchRef,
  query,
  placeholder,
  searchOpen,
  suggestions,
  onQuery,
  onOpen,
  onClear,
}: {
  searchRef: RefObject<HTMLDivElement | null>;
  query: string;
  placeholder: string;
  searchOpen: boolean;
  suggestions: Transaction[];
  onQuery: (value: string) => void;
  onOpen: () => void;
  onClear: () => void;
}) {
  return (
    <div ref={searchRef} className="relative lg:ml-auto lg:w-[250px]">
      <img src="/icons/records/search.svg" alt="" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <input
        value={query}
        placeholder={placeholder}
        aria-label={placeholder}
        onFocus={onOpen}
        onChange={(event) => onQuery(event.target.value)}
        className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white pr-9 pl-9 text-sm text-[#112c23] outline-none placeholder:text-[#71717a] focus:border-[#1a6849]"
      />
      <img src="/icons/tx/chev.svg" alt="" className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2" />
      {searchOpen ? (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-[#dfe5dd] bg-white shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
          <button type="button" className="w-full px-3 py-2 text-left text-sm text-[#236355]" onClick={onClear}>Clear search</button>
          {suggestions.map((item) => (
            <Link key={item.id} href={`/transactions/${item.id}`} className="block border-t border-[#f0f2f0] px-3 py-2 hover:bg-[#f4f6f3]" onClick={onClear}>
              <span className="block text-sm font-medium text-[#162e25]">{item.name} · {item.reference}</span>
              <span className="block text-xs text-[#71717a]">{item.kind === "Top-up" ? "Funding" : "Withdrawal"} · {naira(item.amount)} · {item.date}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function LedgerTable({
  rows,
  nameHeading,
  dateHeading,
  emptyTitle,
  emptyBody,
  emptyAction,
  emptyIcon = "/icons/records/search.svg",
}: {
  rows: Transaction[];
  nameHeading: string;
  dateHeading: string;
  emptyTitle: string;
  emptyBody: string;
  emptyAction?: { label: string; href?: string; onClick?: () => void };
  emptyIcon?: string;
}) {
  return (
    <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain rounded-[6px] border border-[#dfe5dd] [&_th]:whitespace-nowrap">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="bg-[#f5f6f5] text-[13px] text-[#53675e]">
            {[nameHeading, "Reference", dateHeading, "Amount", "Status", ""].map((heading) => (
              <th key={heading || "action"} className="px-4 py-2.5 font-medium">{heading}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-4 py-10">
                <EmptyPanel icon={emptyIcon} title={emptyTitle} body={emptyBody} action={emptyAction} inset />
              </td>
            </tr>
          ) : rows.map((row) => {
            const reviewed = row.review === "requested" || row.review === "complete";
            const label = row.status === "Failed" ? (reviewed ? "View review" : "Review payout") : "View details";
            return (
              <tr key={row.id} className="border-t border-[#dfe5df]">
                <td className="px-4 py-3">
                  <p className="text-[15px] font-medium text-[#112c23]">{row.name}</p>
                  <p className="text-xs text-[#53675e]">{row.detail}</p>
                </td>
                <td className="px-4 py-3 text-[13px] text-[#112c23]">{row.reference}</td>
                <td className="px-4 py-3 text-[#53675e]">{row.requested}</td>
                <td className="px-4 py-3 text-[15px] font-medium text-[#112c23]">{naira(row.amount)}</td>
                <td className="px-4 py-3"><TxStatusBadge value={row.status} /></td>
                <td className="px-4 py-3">
                  <Link href={`/transactions/${row.id}`} className={`inline-flex items-center gap-2 text-[13px] font-medium ${label === "Review payout" ? "text-[#a3292d]" : "text-[#53675e]"}`}>
                    {label}
                    <img src="/icons/records/next.svg" alt="" className="size-3.5" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function EmptyPanel({
  icon,
  title,
  body,
  action,
  inset = false,
}: {
  icon: string;
  title: string;
  body: string;
  action?: { label: string; href?: string; onClick?: () => void; primary?: boolean };
  inset?: boolean;
}) {
  return (
    <div className={inset ? "text-center" : "mt-3 rounded-[10px] border border-[#dfe5dd] px-4 py-12 text-center"}>
      <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-[#eef5fb]">
        <img src={icon} alt="" className="size-6" />
      </span>
      <p className="mt-4 font-medium text-[#162e25]">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-[#4e6358]">{body}</p>
      {action?.href ? <Link href={action.href} className={`mt-4 inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium ${action.primary ? "bg-[#0f2a1f] text-white" : "border border-[#dfe5dd] bg-white text-[#162e25]"}`}>{action.label}</Link> : null}
      {action?.onClick ? <button type="button" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-4 text-sm font-medium text-[#162e25]" onClick={action.onClick}>{action.label}</button> : null}
    </div>
  );
}

function ExportDialogs({
  open,
  ready,
  scope,
  format,
  currentCount,
  allCount,
  workspace,
  onScope,
  onFormat,
  onClose,
  onExport,
  onDone,
}: {
  open: boolean;
  ready: { filename: string; count: number; scope: string; format: string } | null;
  scope: string;
  format: string;
  currentCount: number;
  allCount: number;
  workspace: string;
  onScope: (value: string) => void;
  onFormat: (value: string) => void;
  onClose: () => void;
  onExport: () => void;
  onDone: () => void;
}) {
  const emptyCurrent = scope === "Current view" && currentCount === 0;
  return (
    <>
      <TxDialog
        open={open}
        title="Export transactions"
        description={`Download a ledger for ${workspace}.`}
        onClose={onClose}
        footer={(
          <>
            <button type="button" className="h-[38px] rounded-[7px] border border-[#dfe5dd] px-3 text-sm" onClick={onClose}>Cancel</button>
            <button type="button" className="inline-flex h-[38px] items-center gap-2 rounded-[7px] bg-[#112c23] px-3 text-sm font-medium text-white disabled:opacity-40" disabled={emptyCurrent} onClick={onExport}>
              <img src="/icons/tx/download.svg" alt="" className="size-4 brightness-0 invert" />
              Export file
            </button>
          </>
        )}
      >
        <p className="text-sm font-medium text-[#162e25]">Records to include</p>
        <div className="mt-2">
          <LedgerSelect ariaLabel="Records to include" value={scope} options={scopes} onChange={onScope} widthClass="w-full" />
        </div>
        <p className="mt-2 text-sm text-[#53675e]">{transactionCount(scope === "All transactions" ? allCount : currentCount)}</p>
        <p className="mt-4 text-sm font-medium text-[#162e25]">File format</p>
        <div className="mt-2">
          <LedgerSelect ariaLabel="File format" value={format} options={formats} onChange={onFormat} widthClass="w-full" />
        </div>
        <div className="mt-4 flex gap-3 rounded-[7px] bg-[#f6f8f6] px-3 py-3">
          <img src="/icons/records/file.svg" alt="" className="mt-0.5 size-4" />
          <div>
            <p className="text-sm font-medium text-[#162e25]">Included fields</p>
            <p className="text-[13px] text-[#53675e]">Reference, employee or organisation, date, type, status, amount, fee and payroll impact. Account numbers are masked.</p>
          </div>
        </div>
        {emptyCurrent ? <p className="mt-3 text-sm text-[#b54708]">This view is empty. Choose All pay cycles to export.</p> : null}
      </TxDialog>
      <TxDialog
        open={Boolean(ready)}
        title="Export ready"
        description="Your transaction file is ready."
        onClose={onDone}
        footer={<button type="button" className="h-[38px] rounded-[7px] bg-[#112c23] px-4 text-sm font-medium text-white" onClick={onDone}>Done</button>}
      >
        {ready ? (
          <>
            <div className="flex items-center gap-3 rounded-[7px] bg-[#e7f6ee] px-3 py-3">
              <span className="inline-flex size-9 items-center justify-center rounded-lg bg-white">
                <img src="/icons/records/file.svg" alt="" className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-[#162e25]">{ready.filename}</p>
                <p className="text-xs text-[#53675e]">{transactionCount(ready.count)}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-[#53675e]">Organisation</dt><dd className="font-medium text-[#162e25]">{workspace}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#53675e]">Scope</dt><dd className="font-medium text-[#162e25]">{ready.scope}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-[#53675e]">Format</dt><dd className="font-medium text-[#162e25]">{ready.format}</dd></div>
            </dl>
          </>
        ) : null}
      </TxDialog>
    </>
  );
}

function transactionCount(count: number) {
  return `${count} ${count === 1 ? "transaction" : "transactions"}`;
}

"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import { StatusPill } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";
import type { TxKind } from "@/lib/types";
import { cn } from "cn";

function DashIcon({ name, className = "size-4" }: { name: string; className?: string }) {
  return <img src={`/icons/dash/${name}.svg`} alt="" className={`${className} max-w-none shrink-0`} />;
}

const withdrawalDays = [
  { label: "3 Nov", date: "3 Nov 2026", paid: 44, other: 0, rows: [{ label: "Paid", amount: "₦10,000", dot: "#0f2a1f" }] },
  { label: "4 Nov", date: "4 Nov 2026", paid: 0, other: 29, rows: [{ label: "Failed", amount: "₦6,500", dot: "#b42318" }] },
  { label: "5 Nov", date: "5 Nov 2026", paid: 0, other: 22, rows: [{ label: "Processing", amount: "₦5,000", dot: "#80570c" }] },
  {
    label: "6 Nov",
    date: "6 Nov 2026",
    paid: 56,
    other: 36,
    rows: [
      { label: "Paid", amount: "₦12,500", dot: "#0f2a1f" },
      { label: "Processing", amount: "₦5,000", dot: "#80570c" },
      { label: "Failed", amount: "₦3,000", dot: "#b42318" },
    ],
  },
];
const months = ["November 2026", "October 2026", "September 2026"] as const;

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading dashboard…</p>}>
      <DashboardScreen />
    </Suspense>
  );
}

function DashboardScreen() {
  const params = useSearchParams();
  return <DashboardView key={params.toString()} />;
}

function DashboardView() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const setup = params.get("setup") === "1";
  const people = params.get("view") === "people";
  const finance = params.get("panel") === "reconciliation";
  const pendingDeposit = params.get("deposit") === "pending";
  const frozen = params.get("cycle") === "frozen";
  const nextCycle = params.get("cycle") === "december";
  const clearQueue = params.get("attention") === "clear";
  const monthParam = params.get("month");
  const month = monthParam === "October" ? "October 2026" : monthParam === "September" ? "September 2026" : "November 2026";
  const filterParam = params.get("filter");
  const filter: "All" | TxKind = filterParam === "Top-up" || filterParam === "Withdrawal" ? filterParam : "All";
  const monthOpen = params.get("menu") === "1";
  const chartDay = params.get("chart");
  const [chartHover, setChartHover] = useState<string | null>(null);
  const shownChart = chartDay || chartHover;

  const cycleRows = useMemo(() => {
    if (month === "September 2026") return [];
    return portal.transactions.filter((item) => item.cycle === month);
  }, [month, portal.transactions]);
  const rows = useMemo(
    () => cycleRows.filter((item) => filter === "All" || item.kind === filter),
    [cycleRows, filter],
  );
  const november = useMemo(() => portal.transactions.filter((item) => item.cycle === "November 2026"), [portal.transactions]);
  const withdrawals = november.filter((item) => item.kind === "Withdrawal");
  const completed = withdrawals.filter((item) => item.status === "Successful" || item.status === "Adjusted");
  const paid = completed.reduce((sum, item) => sum + item.amount, 0);
  const requested = withdrawals.reduce((sum, item) => sum + item.amount, 0);
  const topUps = november.filter((item) => item.kind === "Top-up" && item.status === "Successful");
  const received = topUps.reduce((sum, item) => sum + item.amount, 0);
  const pending = november.find((item) => item.status === "Pending");
  const missingBanks = portal.employees.filter((person) => person.account === "Missing").length;
  const held = portal.attention.filter((item) => item.source === "Payroll sync").length;
  const failed = withdrawals.filter((item) => item.status === "Failed").length;
  const unread = portal.notices.some((item) => !item.read);
  const activeEmployees = portal.employees.filter((person) => person.status === "Active").length;
  const inactiveEmployees = portal.employees.filter((person) => person.status === "Inactive").length;

  function go(next: Record<string, string | null>) {
    const query = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) query.set(key, value);
      else query.delete(key);
    }
    const search = query.toString();
    router.push(search ? `/dashboard?${search}` : "/dashboard");
  }

  if (setup) return <NewWorkspace firstName={portal.profile.name.split(" ")[0]} workspaceName={portal.workspaceName} />;
  if (people) {
    return (
      <PeopleDashboard
        firstName={portal.profile.name.split(" ")[0]}
        workspaceName={portal.workspaceName}
        unread={unread}
        employees={portal.employees.length}
        active={activeEmployees}
        inactive={inactiveEmployees}
        missingBanks={missingBanks}
        held={held}
      />
    );
  }

  const cycleVariant = pendingDeposit || frozen || nextCycle || clearQueue || monthOpen || month !== "November 2026";
  const cycleLabel = cycleVariant ? "Payroll cycle" : "November payroll";
  const closeLabel = frozen ? "View frozen payroll" : nextCycle ? "View last close" : cycleVariant ? "Review payroll close" : "Review deductions";
  const activityLink = finance || cycleVariant ? "View all transactions ›" : "View withdrawals ›";
  const period = nextCycle ? "1–31 Dec" : "1–30 Nov";
  const cutoff = nextCycle ? "29 Dec · 23:59 WAT" : "28 Nov · 23:59 WAT";
  const payday = nextCycle ? "31 Dec" : "30 Nov";
  const emptyMonth = month === "September 2026" || (month === "October 2026" && filter === "Top-up" && rows.length === 0);
  const emptyTitle = month === "October 2026" && filter === "Top-up" ? "No top-ups in October" : `No activity in ${month.split(" ")[0]}`;
  const emptyCopy = month === "October 2026" && filter === "Top-up"
    ? "No funds were added to your balance this pay cycle."
    : "No top-ups or withdrawal requests were recorded for this pay cycle.";

  return (
    <div className="flex flex-col gap-3 px-3 pt-4 pb-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[32px] leading-9 font-semibold tracking-[-0.64px] text-[#162e25]">Hello, {portal.profile.name.split(" ")[0]}</h1>
          <p className="text-[15px] leading-[19px] text-[#4e6358]">Here’s where {portal.workspaceName} stands this payroll cycle.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex h-[34px] items-center gap-2 rounded-[18px] bg-white px-3 text-[13px] font-medium text-[#162e25]">
            <DashIcon name="date" />
            14 November 2026
          </div>
          <Link href="/dashboard/notifications" aria-label="Notification centre" className="relative inline-flex size-[38px] items-center justify-center rounded-[11px] border border-[#dfe5dd] bg-white">
            <DashIcon name="bell" className="size-[18px]" />
            {unread ? <span className="absolute top-[5px] left-[23px] size-[7px] rounded-[4px] bg-[#d95125]" /> : null}
          </Link>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="flex flex-col gap-2 rounded-[18px] border border-[#dfe5df] p-[18px]">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-[#4e6358]">Available funding balance</h2>
            <span className="inline-flex h-6 items-center rounded-[14px] border border-[#dfe3da] px-2 text-[11px] font-semibold text-[#4e6358]">NGN</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2">
            <p className="text-[45px] leading-[50px] font-semibold tracking-[-0.9px] text-[#162e25]">{naira(portal.balance)}</p>
            {pendingDeposit ? <span className="mb-2 inline-flex h-6 items-center rounded-full bg-[#fff4d9] px-2 text-[11px] font-medium text-[#80570c]">Top-up pending {naira(50000)}</span> : null}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Link href="/dashboard/add-funds" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#153a2b] text-sm font-medium text-white">
              <DashIcon name="plus" />
              Add funds
            </Link>
            <Link href="/transactions?type=Top-up" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#f4f5ef] text-sm font-medium text-[#162e25]">
              <DashIcon name="receipt" />
              Funding history
            </Link>
          </div>
          {finance ? (
            <div className="rounded-xl bg-[#f4f5ef] px-3 py-2">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-[#162e25]">Reconciliation</p>
                <button type="button" className="text-[13px] font-medium text-[#1a6849]" onClick={() => portal.notify("Activity export is ready to download.")}>Export transactions ›</button>
              </div>
              <p className="mt-2 text-sm font-medium text-[#162e25]">1 deposit confirmed · {naira(received || 50000)}</p>
              <p className="mt-1 text-xs text-[#4e6358]">Review deposit details in funding history.</p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#f4f5ef] px-3 py-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#162e25]">{cycleLabel}</p>
                <div className="flex items-center gap-1.5">
                  <Link href="/settings/payroll" className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1a6849]">
                    View cycle
                    <DashIcon name="chev" className="size-[13px]" />
                  </Link>
                  <Link href="/dashboard/payroll-close" className="inline-flex h-7 items-center gap-1.5 rounded-md border border-[#dfe5dd] bg-white px-2.5 text-[13px] font-medium text-[#113829]">
                    <DashIcon name="calendar" className="size-[15px]" />
                    {closeLabel}
                  </Link>
                </div>
              </div>
              <div className="mt-1.5 grid gap-1.5 sm:grid-cols-3">
                {[
                  ["Earning period", period],
                  ["Withdrawal cutoff", cutoff],
                  ["Payday", payday],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-white px-2.5 py-2">
                    <p className="text-xs text-[#4e6358]">{label}</p>
                    <p className="text-base font-semibold text-[#162e25]">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="grid gap-2.5 sm:grid-cols-2">
          <Link href="/transactions?status=Successful" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#112c23] px-4 py-3 text-white">
            <span className="flex items-center justify-between text-sm font-medium">
              Paid to employees
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-[#53675e]"><DashIcon name="out" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold tracking-[-0.62px]">{naira(paid)}</span>
              <span className="text-xs">Paid to {completed.length} employees</span>
            </span>
          </Link>
          <Link href="/transactions" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Withdrawals requested
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="layers" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold tracking-[-0.62px] text-[#162e25]">{naira(requested)}</span>
              <span className="text-xs text-[#4e6358]">{withdrawals.length} requests this cycle</span>
            </span>
          </Link>
          <Link href="/transactions?type=Top-up" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Funding received
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="in" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold tracking-[-0.62px] text-[#162e25]">{naira(received)}</span>
              <span className="text-xs text-[#4e6358]">{topUps.length} confirmed top-up{topUps.length === 1 ? "" : "s"}</span>
            </span>
          </Link>
          <Link href="/transactions?status=Pending" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Pending withdrawal
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="clock" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold tracking-[-0.62px] text-[#162e25]">{pending ? naira(pending.amount) : "₦0"}</span>
              <span className="text-xs text-[#4e6358]">Awaiting bank confirmation</span>
            </span>
          </Link>
        </section>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-[18px] border border-[#dfe5df] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-[#162e25]">Recent activity</h2>
            <Link href="/transactions" className="text-sm font-medium text-[#1a6849]">{activityLink}</Link>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex rounded-full bg-[#f4f5ef] p-1 text-sm">
              {(["All", "Top-up", "Withdrawal"] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => go({ filter: item === "All" ? null : item, menu: null })}
                  className={`h-8 rounded-full px-3 ${filter === item ? "bg-[#153a2b] text-white" : "text-[#4e6358]"}`}
                >
                  {item === "Top-up" ? "Top-ups" : item === "Withdrawal" ? "Withdrawals" : "All"}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#dfe5dd] bg-white px-3 text-xs font-medium text-[#162e25]"
                  aria-expanded={monthOpen}
                  onClick={() => go({ menu: monthOpen ? null : "1" })}
                >
                  <DashIcon name="calendar" className="size-3.5" />
                  {month}
                  <img src="/icons/chevron-down.svg" alt="" className="size-3" />
                </button>
                {monthOpen ? (
                  <ul className="absolute right-0 z-20 mt-1 w-[175px] rounded-lg border border-[#e4e4e7] bg-white p-1.5 shadow-lg">
                    {months.map((item) => (
                      <li key={item}>
                        <button
                          type="button"
                          className="w-full rounded-md px-2.5 py-2 text-left text-sm hover:bg-[#f4f5ef]"
                          onClick={() => go({ month: item === "November 2026" ? null : item.split(" ")[0], menu: null })}
                        >
                          {item}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
              <button type="button" className="inline-flex h-8 items-center gap-1.5 text-sm font-medium text-[#162e25]" onClick={() => portal.notify("Activity export is ready to download.")}>
                <DashIcon name="download" className="size-3.5" />
                Export
              </button>
            </div>
          </div>
          {rows.length === 0 ? (
            <div className="mt-3 flex flex-col items-center rounded-[12px] bg-[#f7f8f4] px-4 py-10 text-center">
              <img src="/icons/dash/empty.svg" alt="" className="h-[53px] w-[65px]" />
              <p className="mt-3 text-base font-semibold text-[#162e25]">{emptyMonth ? emptyTitle : `No activity in ${month.split(" ")[0]}`}</p>
              <p className="mt-1 max-w-sm text-sm text-[#4e6358]">{emptyCopy}</p>
              <button type="button" className="mt-3 inline-flex h-8 items-center rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium text-[#162e25]" onClick={() => go({ month: null, filter: null, menu: null })}>
                Show current cycle
              </button>
            </div>
          ) : (
            <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
                    {["Employee / organisation", "Reference", "Date", "Amount", "Status", ""].map((heading) => (
                      <th key={heading || "go"} className="px-3 py-2 font-medium first:rounded-l-lg last:rounded-r-lg">{heading}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id} className="border-b border-[#f3f3f1]">
                      <td className="px-3 py-3">
                        <Link href={`/transactions/${row.id}`} className="flex items-center gap-2">
                          <span className={`inline-flex size-7 items-center justify-center rounded-full ${row.kind === "Top-up" ? "bg-[#e7f6ee]" : "bg-[#f4f5ef]"}`}>
                            <DashIcon name={row.kind === "Top-up" ? "topup" : "arrow"} className="size-3.5" />
                          </span>
                          <span>
                            <span className="block font-medium text-[#162e25]">{row.name}</span>
                            <span className="text-xs text-[#71717a]">{row.kind === "Top-up" ? "Top-up" : "Withdrawal"}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-[#3f3f46]">{row.reference}</td>
                      <td className="px-3 py-3">{row.date}</td>
                      <td className="px-3 py-3 font-medium">{row.kind === "Top-up" ? `+${naira(row.amount)}` : naira(row.amount)}</td>
                      <td className="px-3 py-3"><StatusPill value={row.status} /></td>
                      <td className="px-3 py-3"><DashIcon name="row-chev" className="size-3" /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className="relative flex flex-col gap-1 rounded-[18px] border border-[#dfe5df] bg-white p-[14px]">
            <div className="flex h-[29px] items-center justify-between gap-3">
              <h2 className="text-[18px] leading-[23px] font-semibold text-[#162e25]">Withdrawal requests</h2>
              <p className="shrink-0 text-[12px] leading-[15px] font-medium whitespace-nowrap text-[#4e6358]">3–6 Nov</p>
            </div>
            <div className="flex h-5 items-center gap-3 text-[11px] leading-[14px] text-[#4e6358]">
              <span className="inline-flex items-center gap-[5px]"><span className="size-[9px] rounded-[3px] bg-[#153a2b]" />Paid</span>
              <span className="inline-flex items-center gap-[5px]"><span className="size-[9px] rounded-[3px] bg-[#f18b64]" />Other requests</span>
            </div>
            {(() => {
              const day = withdrawalDays.find((item) => item.label === shownChart);
              if (!day) return null;
              const place = day.label === "3 Nov" ? "left-3" : day.label === "6 Nov" ? "right-3" : "left-1/2 -translate-x-1/2";
              return (
                <span role="tooltip" className={cn("absolute top-3 z-20 w-[208px] rounded-xl bg-white p-3 text-left shadow-[0_8px_24px_rgba(15,42,31,0.12)]", place)}>
                  <span className="block text-sm font-semibold text-[#162e25]">{day.date}</span>
                  <span className="mt-2 flex flex-col gap-1.5">
                    {day.rows.map((row) => (
                      <span key={row.label} className="flex items-center gap-2 text-xs leading-[18px]">
                        <span className="size-2 rounded-full" style={{ backgroundColor: row.dot }} />
                        <span className="flex-1 text-[#4e6358]">{row.label}</span>
                        <span className="font-medium text-[#162e25]">{row.amount}</span>
                      </span>
                    ))}
                  </span>
                </span>
              );
            })()}
            <div className="relative h-[143px] w-full rounded-[10px] bg-[#f4f5ef]">
              <span className="absolute top-[15px] left-[5px] text-[9px] leading-3 text-[#607065]">₦20k</span>
              <span className="absolute top-[59px] left-[5px] text-[9px] leading-3 text-[#607065]">₦10k</span>
              <span className="absolute top-[104px] left-[5px] text-[9px] leading-3 text-[#607065]">₦0</span>
              <span className="absolute top-[21px] right-3 left-[37px] h-px bg-[#d9ded4]" />
              <span className="absolute top-[65px] right-3 left-[37px] h-px bg-[#d9ded4]" />
              <span className="absolute top-[110px] right-3 left-[37px] h-px bg-[#d9ded4]" />
              <div className="absolute top-[21px] right-2 left-[37px] grid h-[89px] grid-cols-4">
                {withdrawalDays.map((day) => (
                  <button
                    key={day.label}
                    type="button"
                    className="relative flex h-full flex-col items-center justify-end"
                    aria-expanded={shownChart === day.label}
                    aria-label={`${day.date} withdrawal breakdown`}
                    onMouseEnter={() => setChartHover(day.label)}
                    onMouseLeave={() => setChartHover((current) => (current === day.label ? null : current))}
                    onFocus={() => setChartHover(day.label)}
                    onBlur={() => setChartHover((current) => (current === day.label ? null : current))}
                    onClick={() => go({ chart: day.label })}
                  >
                    {day.other ? (
                      <span className="relative w-7 overflow-hidden rounded-[3px] bg-[#f18b64]" style={{ height: day.other }}>
                        <img src="/icons/dash/hatch.svg" alt="" className="absolute inset-0 h-full w-full max-w-none" />
                      </span>
                    ) : null}
                    {day.paid ? <span className="w-7 rounded-[3px] bg-[#153a2b]" style={{ height: day.paid }} /> : null}
                  </button>
                ))}
              </div>
              <div className="absolute top-[117px] right-2 left-[37px] grid grid-cols-4">
                {withdrawalDays.map((day) => (
                  <span key={day.label} className="text-center text-[11px] leading-[14px] text-[#4e6358]">{day.label}</span>
                ))}
              </div>
            </div>
          </section>
          <section className="rounded-[18px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#162e25]">Needs attention</h2>
            {clearQueue || finance ? (
              finance && !clearQueue ? (
                <ul className="mt-3 divide-y divide-[#f3f3f1]">
                  <li>
                    <Link href="/transactions?status=Failed" className="flex items-center gap-3 py-2.5 text-sm text-[#162e25]">
                      <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#fbf1e0] text-xs font-semibold text-[#b54708]">{failed}</span>
                      <span className="flex-1">Failed withdrawal</span>
                      <DashIcon name="row-chev" className="size-3" />
                    </Link>
                  </li>
                </ul>
              ) : (
                <div className="mt-3 flex items-center gap-3 rounded-xl bg-[#f4f5ef] px-3 py-3">
                  <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#e7f6ee]">
                    <img src="/icons/setup/tick.svg" alt="" className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-[#162e25]">You’re all caught up</span>
                    <span className="block text-xs text-[#4e6358]">New issues will appear here.</span>
                  </span>
                </div>
              )
            ) : (
              <ul className="mt-3 divide-y divide-[#f3f3f1]">
                {[
                  [String(missingBanks), "Bank accounts to complete", "/employees?account=Missing"],
                  [String(held), "Held payroll records", "/work-records"],
                  [String(failed), "Failed withdrawal", "/transactions?status=Failed"],
                ].map(([count, label, href]) => (
                  <li key={label}>
                    <Link href={href} className="flex items-center gap-3 py-2.5 text-sm text-[#162e25]">
                      <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#fbf1e0] text-xs font-semibold text-[#b54708]">{count}</span>
                      <span className="flex-1">{label}</span>
                      <DashIcon name="row-chev" className="size-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {finance ? null : (
        <section className="flex flex-col gap-3 rounded-[18px] border border-[#dfe5df] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#162e25]">Earnings confirmed through</h2>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#4e6358]">
              <span className="inline-flex items-center gap-2"><DashIcon name="calendar" className="size-4" /> Salary accrual <strong className="font-semibold text-[#162e25]">12 Nov</strong></span>
              <span className="inline-flex items-center gap-2"><DashIcon name="sync" className="size-4" /> Payroll sync <strong className="font-semibold text-[#162e25]">12 Nov</strong></span>
              <span className="inline-flex items-center gap-2"><DashIcon name="record" className="size-4" /> Manual uploads <strong className="font-semibold text-[#162e25]">6 Nov</strong></span>
            </div>
          </div>
          <Link href="/work-records" className="text-sm font-medium text-[#1a6849]">View work records ›</Link>
        </section>
      )}
    </div>
  );
}

function PeopleDashboard({
  firstName,
  workspaceName,
  unread,
  employees,
  active,
  inactive,
  missingBanks,
  held,
}: {
  firstName: string;
  workspaceName: string;
  unread: boolean;
  employees: number;
  active: number;
  inactive: number;
  missingBanks: number;
  held: number;
}) {
  return (
    <div className="flex flex-col gap-3 px-3 pt-4 pb-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[32px] leading-9 font-semibold tracking-[-0.64px] text-[#162e25]">Hello, {firstName}</h1>
          <p className="text-[15px] leading-[19px] text-[#4e6358]">Here’s where {workspaceName} stands this payroll cycle.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex h-[34px] items-center gap-2 rounded-[18px] bg-white px-3 text-[13px] font-medium text-[#162e25]">
            <DashIcon name="date" />
            14 November 2026
          </div>
          <Link href="/dashboard/notifications" aria-label="Notification centre" className="relative inline-flex size-[38px] items-center justify-center rounded-[11px] border border-[#dfe5dd] bg-white">
            <DashIcon name="bell" className="size-[18px]" />
            {unread ? <span className="absolute top-[5px] left-[23px] size-[7px] rounded-[4px] bg-[#d95125]" /> : null}
          </Link>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="flex flex-col gap-3 rounded-[18px] border border-[#dfe5df] p-[18px]">
          <p className="text-base font-medium text-[#4e6358]">Employee directory</p>
          <p className="text-[45px] leading-[50px] font-semibold tracking-[-0.9px] text-[#162e25]">{employees} employees</p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <Link href="/employees" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#153a2b] text-sm font-medium text-white">
              <DashIcon name="people" />
              View employees
            </Link>
            <Link href="/employees?invite=1" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#f4f5ef] text-sm font-medium text-[#162e25]">
              <DashIcon name="plus-dark" />
              Invite employee
            </Link>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="rounded-xl bg-[#f4f5ef] px-3 py-3">
              <p className="text-sm text-[#4e6358]">Active employees</p>
              <p className="text-[31px] font-semibold text-[#162e25]">{active}</p>
            </div>
            <div className="rounded-xl bg-[#f4f5ef] px-3 py-3">
              <p className="text-sm text-[#4e6358]">Inactive employees</p>
              <p className="text-[31px] font-semibold text-[#162e25]">{inactive}</p>
            </div>
          </div>
        </section>
        <section className="grid gap-2.5 sm:grid-cols-2">
          <Link href="/employees?account=Missing" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#c2410c] px-4 py-3 text-white">
            <span className="flex items-center justify-between text-sm font-medium">
              Bank accounts to fix
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white/20"><DashIcon name="bank" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold">{missingBanks}</span>
              <span className="text-xs">Missing or failed verification</span>
            </span>
          </Link>
          <Link href="/work-records" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Held payroll records
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="record" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold text-[#162e25]">{held}</span>
              <span className="text-xs text-[#4e6358]">Need an employer review</span>
            </span>
          </Link>
          <Link href="/work-records" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Salary accrual
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="calendar" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold text-[#162e25]">12 Nov</span>
              <span className="text-xs text-[#4e6358]">Latest confirmed work date</span>
            </span>
          </Link>
          <Link href="/work-records" className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">
              Manual uploads
              <span className="inline-flex size-[25px] items-center justify-center rounded-[9px] bg-white"><DashIcon name="record" className="size-3" /></span>
            </span>
            <span>
              <span className="block text-[31px] leading-[35px] font-semibold text-[#162e25]">6 Nov</span>
              <span className="text-xs text-[#4e6358]">Latest confirmed work date</span>
            </span>
          </Link>
        </section>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-[18px] border border-[#dfe5df] p-4">
          <h2 className="text-lg font-semibold text-[#162e25]">Employee actions</h2>
          <ul className="mt-3 space-y-2">
            {[
              ["bank", "Complete bank details", "Add missing accounts and resolve verification failures.", "/employees?account=Missing"],
              ["mail", "Review invitations", "Check employee invitations and delivery status.", "/employees"],
              ["sync", "Review held records", "Resolve unmatched IDs or corrected earnings.", "/work-records"],
              ["record", "Upload work records", "Submit a spreadsheet for the next earnings update.", "/work-records/upload"],
            ].map(([icon, title, copy, href]) => (
              <li key={title}>
                <Link href={href} className="flex items-center gap-3 rounded-xl bg-[#f7f8f4] px-3 py-3">
                  <span className="inline-flex size-[34px] items-center justify-center rounded-lg bg-white">
                    <DashIcon name={icon} className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#162e25]">{title}</span>
                    <span className="block text-xs text-[#4e6358]">{copy}</span>
                  </span>
                  <DashIcon name="row-chev" className="size-3" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <div className="flex flex-col gap-4">
          <section className="rounded-[18px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#162e25]">Earnings confirmed through</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex justify-between"><span className="text-[#4e6358]">Salary accrual</span><span className="font-semibold text-[#162e25]">12 Nov</span></li>
              <li className="flex justify-between"><span className="text-[#4e6358]">Payroll sync</span><span className="font-semibold text-[#162e25]">12 Nov</span></li>
              <li className="flex justify-between"><span className="text-[#4e6358]">Manual uploads</span><span className="font-semibold text-[#162e25]">6 Nov</span></li>
            </ul>
            <Link href="/work-records" className="mt-3 inline-flex text-sm font-medium text-[#1a6849]">View work records ›</Link>
          </section>
          <section className="rounded-[18px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#162e25]">Needs attention</h2>
            <ul className="mt-3 divide-y divide-[#f3f3f1]">
              {[
                [String(missingBanks), "Bank accounts to complete", "/employees?account=Missing"],
                [String(held), "Held payroll records", "/work-records"],
              ].map(([count, label, href]) => (
                <li key={label}>
                  <Link href={href} className="flex items-center gap-3 py-2.5 text-sm text-[#162e25]">
                    <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#fbf1e0] text-xs font-semibold text-[#b54708]">{count}</span>
                    <span className="flex-1">{label}</span>
                    <DashIcon name="row-chev" className="size-3" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

function NewWorkspace({ firstName, workspaceName }: { firstName: string; workspaceName: string; unread?: boolean }) {
  return (
    <div className="flex flex-col gap-3 px-3 pt-4 pb-2">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[32px] leading-9 font-semibold tracking-[-0.64px] text-[#162e25]">Welcome to Wageet, {firstName}</h1>
          <p className="text-[15px] leading-[19px] text-[#4e6358]">Let’s get {workspaceName} ready for its first withdrawal.</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="inline-flex h-[34px] items-center gap-2 rounded-[18px] bg-white px-3 text-[13px] font-medium text-[#162e25]">
            <DashIcon name="date" />
            14 November 2026
          </div>
          <Link href="/dashboard/notifications?empty=1" aria-label="Notification centre" className="relative inline-flex size-[38px] items-center justify-center rounded-[11px] border border-[#dfe5dd] bg-white">
            <DashIcon name="bell" className="size-[18px]" />
          </Link>
        </div>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-[18px] border border-[#dfe5df] p-[18px]">
          <div className="flex items-center justify-between">
            <p className="text-base font-medium text-[#4e6358]">Workspace setup</p>
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-[#e7f6ee] px-2 text-[11px] font-medium text-[#17803d]"><span className="size-1.5 rounded-full bg-[#17803d]" />In progress</span>
          </div>
          <h2 className="mt-2 text-[26px] font-semibold text-[#162e25]">Set your payroll cycle</h2>
          <p className="mt-1 text-sm text-[#4e6358]">Choose the earning period, payday and withdrawal cutoff.</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e7ece6]">
            <span className="block h-full w-[14%] rounded-full bg-[#153a2b]" />
          </div>
          <p className="mt-2 text-xs text-[#4e6358]">1 of 7 steps complete · Organisation details saved</p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            <Link href="/get-started/payroll" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#153a2b] text-sm font-medium text-white">
              <img src="/icons/setup/date.svg" alt="" className="size-4" />
              Set payroll cycle
            </Link>
            <Link href="/get-started" className="inline-flex h-[39px] items-center justify-center gap-2 rounded-[22px] bg-[#f4f5ef] text-sm font-medium text-[#162e25]">
              <DashIcon name="record" />
              View checklist
            </Link>
          </div>
          <div className="mt-3 rounded-xl bg-[#f4f5ef] px-3 py-3">
            <p className="text-sm font-medium text-[#162e25]">Up next: access policy</p>
            <p className="mt-1 text-xs text-[#4e6358]">Set how much of their earned pay employees can withdraw.</p>
          </div>
        </section>
        <section className="grid gap-2.5 sm:grid-cols-2">
          <div className="flex h-[135px] flex-col justify-between rounded-xl bg-[#e7f2e8] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">Available balance <DashIcon name="receipt" className="size-4" /></span>
            <span>
              <span className="block text-[31px] font-semibold text-[#162e25]">₦0.00</span>
              <span className="text-xs text-[#4e6358]">A confirmed transfer credits your balance.</span>
            </span>
          </div>
          <div className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">Payday <DashIcon name="calendar" className="size-4" /></span>
            <span>
              <span className="block text-[22px] font-semibold text-[#162e25]">Not scheduled</span>
              <span className="text-xs text-[#4e6358]">Your payroll cycle sets the first payday.</span>
            </span>
          </div>
          <div className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">Employee setup <DashIcon name="people" className="size-4" /></span>
            <span>
              <span className="block text-[22px] font-semibold text-[#162e25]">Not started</span>
              <span className="text-xs text-[#4e6358]">Invite employees and verify their bank details.</span>
            </span>
          </div>
          <div className="flex h-[135px] flex-col justify-between rounded-xl bg-[#f4f5ef] px-4 py-3">
            <span className="flex items-center justify-between text-sm font-medium text-[#162e25]">Earnings sources <DashIcon name="sync" className="size-4" /></span>
            <span>
              <span className="block text-[22px] font-semibold text-[#162e25]">Not connected</span>
              <span className="text-xs text-[#4e6358]">Set up accrual, payroll sync or a file upload.</span>
            </span>
          </div>
        </section>
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-[18px] border border-[#dfe5df] p-4">
          <h2 className="text-lg font-semibold text-[#162e25]">Recent activity</h2>
          <div className="mt-3 overflow-hidden rounded-lg">
            <div className="grid grid-cols-4 bg-[#f7f7f5] px-3 py-2 text-xs text-[#71717a]">
              <span>Employee / organisation</span><span>Type</span><span>Amount</span><span>Status</span>
            </div>
            <div className="flex flex-col items-center bg-[#f7f8f4] px-4 py-10 text-center">
              <img src="/icons/dash/empty.svg" alt="" className="h-[53px] w-[65px]" />
              <p className="mt-3 text-base font-semibold text-[#162e25]">Your first transaction will appear here</p>
              <p className="mt-1 max-w-md text-sm text-[#4e6358]">Confirmed top-ups and employee withdrawals appear with their date, amount and status.</p>
            </div>
          </div>
        </section>
        <div className="flex flex-col gap-4">
          <section className="rounded-[18px] border border-[#dfe5df] p-4">
            <h2 className="font-semibold text-[#162e25]">Withdrawal requests</h2>
            <div className="relative mt-3 h-[66px] rounded-[10px] bg-[#f4f5ef]" aria-hidden="true">
              <span className="absolute top-[18px] bottom-[16px] left-[31px] w-px bg-[#d9ded4]" />
              <span className="absolute right-4 bottom-[16px] left-[29px] h-px bg-[#d9ded4]" />
            </div>
            <p className="mt-2 text-sm font-semibold text-[#162e25]">No requests this cycle</p>
            <p className="text-[13px] text-[#4e6358]">The chart starts with the first employee request.</p>
          </section>
          <section className="rounded-[18px] border border-[#dfe5df] p-4">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#e7f6ee]">
                <img src="/icons/setup/tick.svg" alt="" className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-[#162e25]">Nothing needs your attention</p>
                <p className="text-xs text-[#4e6358]">Once setup is complete, any payout failures or work records needing review will appear here.</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

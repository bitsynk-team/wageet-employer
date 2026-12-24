"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import { octoberSalaries, salaryPeople, septemberSalaries } from "@/lib/salary-data";
import { CycleSelect } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";

const cycles = ["November 2026", "October 2026", "September 2026", "All pay cycles"];

export default function SalaryPaymentsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading salary payments…</p>}>
      <SalaryPayments />
    </Suspense>
  );
}

function SalaryPayments() {
  const portal = usePortal();
  const params = useSearchParams();
  const router = useRouter();
  const initial = params.get("cycle") === "October" ? "October 2026" : params.get("cycle") === "September" ? "September 2026" : params.get("cycle") === "All" ? "All pay cycles" : "November 2026";
  const [cycle, setCycle] = useState(initial);
  useEffect(() => {
    setCycle(initial);
  }, [initial]);
  useEffect(() => {
    const requested = params.get("state");
    if (!requested) return;
    portal.applyUiReview({
      salaryPayer: "wageet",
      salaryEnabled: true,
      payrollPhase: requested as typeof portal.payrollPhase,
    });
    // Apply a designed salary tracking state from the query string.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);
  const [receipt, setReceipt] = useState(params.get("receipt") === "1");
  const [retryOpen, setRetryOpen] = useState(params.get("retry") === "1");
  const [reportOpen, setReportOpen] = useState(params.get("export") === "1");
  const [reportReady, setReportReady] = useState("");
  const historyCycle = cycle !== "November 2026";
  const phase = portal.payrollPhase;
  const empty = !historyCycle && !["scheduled", "processing", "partial", "failed", "retry-pending", "paid"].includes(phase);
  const failed = phase === "failed";
  const paid = phase === "paid";
  const processing = phase === "processing";
  const partial = phase === "partial";
  const retrying = phase === "retry-pending";
  const scheduled = phase === "scheduled";
  const tracking = !historyCycle && (processing || partial || failed || retrying || (paid && params.get("view") === "tracking"));
  const history = historyCycle || (!tracking && (scheduled || paid));
  useEffect(() => {
    setReceipt(params.get("receipt") === "1");
    setRetryOpen(params.get("retry") === "1");
    setReportOpen(params.get("export") === "1");
  }, [params]);

  const rows = cycle === "All pay cycles"
    ? [
        ...salaryPeople.map((person) => ({ name: person.name, payrollId: person.payrollId, bank: person.bank, pay: person.pay, reference: person.reference, payday: "30 Nov 2026", status: paid ? "Paid" : "Ready" })),
        ...octoberSalaries.map((row) => ({ ...row, pay: row.amount, payday: "31 Oct 2026", status: "Paid" })),
        ...septemberSalaries.map((row) => ({ ...row, pay: row.amount, payday: "30 Sep 2026", status: "Paid" })),
      ]
    : historyCycle
      ? (cycle === "October 2026" ? octoberSalaries : septemberSalaries).map((row) => ({ ...row, pay: row.amount, payday: cycle === "October 2026" ? "31 Oct 2026" : "30 Sep 2026", status: "Paid" }))
      : salaryPeople.map((person) => ({
          name: person.name,
          payrollId: person.payrollId,
          bank: person.bank,
          pay: person.pay,
          reference: person.reference,
          payday: "30 Nov 2026",
          status: failed && person.name === "Femi Balogun" ? "Failed" : (partial || retrying) && person.name === "Femi Balogun" ? "Pending" : failed || partial || retrying || paid ? "Paid" : processing ? "Processing" : scheduled ? "Scheduled" : "Ready",
        }));

  const paidAmount = cycle === "All pay cycles" ? (paid ? 1550600 : 1085600) : historyCycle ? (cycle === "October 2026" ? 530600 : 555000) : failed || partial || retrying ? 320000 : paid ? 465000 : 0;
  const outstanding = cycle === "All pay cycles" || historyCycle || paid ? 0 : failed || partial || retrying ? 145000 : 465000;
  const pendingLabel = failed ? "Failed" : "Pending";

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold text-[#142e24]">{tracking ? "November salaries" : "Salary payments"}</h1>
          <p className="mt-1 text-sm text-[#52655b]">{cycle === "All pay cycles" ? "Acme Foods Ltd · All pay cycles, newest first" : tracking ? "Acme Foods Ltd · 30 Nov 2026 · PAY-NOV-2026" : empty ? "Acme Foods Ltd · Payday 30 Nov 2026" : `Acme Foods Ltd · Payday ${cycle === "October 2026" ? "31 Oct 2026" : cycle === "September 2026" ? "30 Sep 2026" : "30 Nov 2026"} · ${cycle === "October 2026" ? "PAY-OCT-2026" : cycle === "September 2026" ? "PAY-SEP-2026" : "PAY-NOV-2026"}`}</p>
        </div>
        {tracking ? null : <CycleSelect label="Pay cycle" value={cycle} options={cycles} current="November 2026" onChange={setCycle} />}
      </div>

      {empty ? (
        <section className="mt-4 flex min-h-[280px] flex-col items-center justify-center rounded-[11px] border border-[#dfe5dd] px-4 py-10 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#eef5fb]">
            <img src="/icons/payroll/calendar.svg" alt="" className="size-6" />
          </span>
          <h2 className="mt-4 text-lg font-semibold text-[#162e25]">No salary payments this cycle</h2>
          <p className="mt-1 text-sm text-[#4e6358]">Select a past pay cycle or view the current payroll run.</p>
          <Link href="/payroll" className="mt-4 inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium">View payroll runs</Link>
        </section>
      ) : (
        <>
          {tracking ? (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <SummaryCard label="Payday total" value="₦465,000" />
                <SummaryCard label="Paid" value={naira(paidAmount)} mint />
                <SummaryCard label={pendingLabel} value={naira(outstanding)} />
              </div>
              <div className={`mt-4 flex flex-col gap-3 rounded-[11px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${failed ? "bg-[#fceaec]" : partial || retrying ? "bg-[#fff4e8]" : paid ? "bg-[#e1f4ef]" : "bg-[#eef5fb]"}`}>
                <div className="flex items-start gap-3">
                  <img src={failed || partial ? "/icons/tx/alert.svg" : paid ? "/icons/help/check.svg" : "/icons/records/info-blue.svg"} alt="" className="mt-0.5 size-4" />
                  <div>
                    <p className="font-medium text-[#162e25]">{reportReady ? "Salary report downloaded" : paid ? "All 5 salary payments are complete" : failed ? "Femi Balogun’s transfer failed" : partial ? "Waiting for one bank confirmation" : retrying ? "Retry in progress" : "Salary payments are processing"}</p>
                    <p className="text-sm text-[#4e6358]">{reportReady ? "The report includes all 5 employees, amounts, payment references and transfer statuses." : paid ? "The last payment was confirmed on 30 Nov 2026 at 09:42 WAT. The salary receipt is available below." : failed ? "The bank confirmed the failure and returned ₦145,000. The other four employees have been paid." : partial ? "Femi’s ₦145,000 is pending. Retry only if the bank confirms failure." : retrying ? "Only Femi’s payment was sent again. Wait for the bank to confirm before taking another action." : "Wageet sent 5 payment instructions. Wait for confirmation before taking further action."}</p>
                  </div>
                </div>
                {paid ? <button type="button" className={quiet} onClick={() => setReceipt(true)}>View receipt</button> : null}
                {processing || partial || retrying ? <button type="button" className={quiet} onClick={() => {
                  const next = processing ? "partial" : partial ? "failed" : "paid";
                  portal.setPayrollPhase(next);
                  if (next === "paid") router.replace("/transactions/salaries?view=tracking");
                }}>Check status</button> : null}
                {failed ? <button type="button" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => setRetryOpen(true)}>Retry payment</button> : null}
              </div>
            </>
          ) : (
            <div className="mt-4 grid gap-3 rounded-[10px] bg-[#f8f9f6] p-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="font-semibold text-[#162e25]">{cycle === "All pay cycles" ? "Salary history" : cycle === "November 2026" ? "November payroll" : cycle === "October 2026" ? "October payroll" : "September payroll"} {historyCycle || paid ? <Pill value="Paid" /> : scheduled ? <Pill value="Scheduled" /> : null}</p>
                <p className="text-sm text-[#4e6358]">{cycle === "All pay cycles" ? "15 payments across 3 pay cycles" : paid || historyCycle ? "All 5 employees received their salaries." : "You can cancel before processing starts."}</p>
              </div>
              <div><p className="text-xs text-[#4e6358]">Paid</p><p className="text-lg font-semibold">{naira(paidAmount)}</p></div>
              <div><p className="text-xs text-[#4e6358]">Outstanding</p><p className="text-lg font-semibold">{naira(outstanding)}</p></div>
              <div className="flex flex-wrap items-center justify-start gap-2 lg:justify-end">
                {scheduled ? <Link href="/dashboard/payroll-close" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white">Manage schedule</Link> : null}
                {historyCycle || (cycle === "November 2026" && paid && !tracking) ? <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => setReportOpen((open) => !open)}>Receipt and report</button> : null}
              </div>
            </div>
          )}

          {tracking ? (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-[#162e25]">Salary payments</h2>
                <p className="text-sm text-[#4e6358]">{paid ? "5 of 5" : processing ? "0 of 5" : "4 of 5"} employees paid · Updated 30 Nov 2026 at {paid ? "09:42" : failed ? "09:35" : partial ? "09:20" : "09:00"} WAT</p>
              </div>
              {paid ? <button type="button" className={quiet} onClick={() => setReportOpen((open) => !open)}>Export report</button> : null}
            </div>
          ) : null}
          {reportOpen ? (
            <div className="relative z-20 mt-2 ml-auto w-full max-w-sm rounded-xl border border-[#dfe5dd] bg-white p-1 shadow-[0px_8px_24px_rgba(20,32,31,0.12)]">
              {history ? (
                <button type="button" className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f4f6f3]" onClick={() => { setReportOpen(false); setReceipt(true); }}>
                  <span className="mt-0.5 inline-flex h-5 min-w-8 items-center justify-center rounded bg-[#e1f4ef] px-1 text-[10px] font-semibold text-[#1a6849]">RCP</span>
                  <span>
                    <span className="block text-sm font-medium">View receipt</span>
                    <span className="block text-xs text-[#4e6358]">See the approved salary totals for this cycle.</span>
                  </span>
                </button>
              ) : null}
              {[
                ["Export PDF", "A formatted report for your records.", "PDF", "bg-[#fdecec] text-[#a3292d]"],
                ["Export CSV", "One row per employee for analysis.", "CSV", "bg-[#e1f4ef] text-[#1a6849]"],
                ["Export Excel", "Open the payment list in Excel.", "XLS", "bg-[#e1f4ef] text-[#1a6849]"],
              ].map(([label, note, badge, tone]) => (
                <button key={label} type="button" className="flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left hover:bg-[#f4f6f3]" onClick={() => { setReportOpen(false); setReportReady(label); }}>
                  <span className={`mt-0.5 inline-flex h-5 min-w-8 items-center justify-center rounded px-1 text-[10px] font-semibold ${tone}`}>{badge}</span>
                  <span>
                    <span className="block text-sm font-medium">{label}</span>
                    <span className="block text-xs text-[#4e6358]">{note}</span>
                  </span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="mt-4 max-w-full overflow-x-auto rounded-[11px] border border-[#dfe5dd]">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="bg-[#f6f6f6] text-xs text-[#4e6358]">
                  {(cycle === "All pay cycles" ? ["Employee", "Payday", "Bank account", "Reference", "Payment amount", "Status"] : history ? ["Employee", "Bank account", "Payment amount", "Status"] : ["Employee", "Bank account", "Payment reference", "Payment amount", "Status"]).map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={`${row.reference}-${row.payday}`} className={`border-t border-[#dfe5dd] ${row.status === "Failed" ? "bg-[#fceaec]" : row.status === "Pending" && (partial || retrying) ? "bg-[#fff8ee]" : ""}`}>
                    <td className="px-4 py-4 font-medium">{row.name}<span className="block text-xs font-normal text-[#4e6358]">{row.payrollId}</span></td>
                    {cycle === "All pay cycles" ? <td className="px-4 py-4">{row.payday}</td> : null}
                    <td className="px-4 py-4">{row.bank}</td>
                    {history && cycle !== "All pay cycles" ? null : <td className="px-4 py-4">{row.reference}</td>}
                    <td className="px-4 py-4">{naira(row.pay)}</td>
                    <td className="px-4 py-4"><Pill value={row.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {receipt ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={() => setReceipt(false)} />
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-[492px] rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-[#142e24]">Salary receipt</h2>
                <p className="mt-1 text-sm text-[#52655b]">Acme Foods Ltd · {cycle === "October 2026" ? "PAY-OCT-2026" : cycle === "September 2026" ? "PAY-SEP-2026" : "PAY-NOV-2026"}</p>
              </div>
              <button type="button" aria-label="Close" onClick={() => setReceipt(false)} className="inline-flex size-9 items-center justify-center rounded-[7px] border border-[#dfe5dd] text-[#53675e]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </button>
            </div>
            <dl className="mt-3 space-y-2 rounded-[8px] bg-[#f6f8f6] px-3 py-3 text-sm">
              <div className="flex justify-between"><dt className="text-[#4e6358]">Take-home pay</dt><dd>₦555,000</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Early withdrawals</dt><dd>{cycle === "October 2026" ? "−₦24,400" : cycle === "September 2026" ? "₦0" : "−₦90,000"}</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Salary payments</dt><dd className="font-medium text-[#1a6849]">{naira(historyCycle ? (cycle === "October 2026" ? 530600 : 555000) : 465000)}</dd></div>
            </dl>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-[#4e6358]">Recipients</dt><dd>5 of 5 paid</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Approved by</dt><dd>{portal.approver}</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Approved on</dt><dd>29 Nov 2026, 09:30 WAT</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Completed on</dt><dd>{cycle === "October 2026" ? "31 Oct 2026, 09:42 WAT" : cycle === "September 2026" ? "30 Sep 2026, 09:42 WAT" : "30 Nov 2026, 09:42 WAT"}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" className={quiet} onClick={() => setReceipt(false)}>Close</button>
              <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { setReceipt(false); setReportOpen(true); }}>Export report</button>
            </div>
          </div>
        </div>
      ) : null}

      {retryOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={() => setRetryOpen(false)} />
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-[492px] rounded-2xl bg-white p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-2xl font-semibold text-[#142e24]">Retry Femi’s payment?</h2>
              <button type="button" aria-label="Close" onClick={() => setRetryOpen(false)} className="inline-flex size-9 items-center justify-center rounded-[7px] border border-[#dfe5dd] text-[#53675e]">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p className="mt-2 text-sm text-[#52655b]">The bank confirmed the original transfer failed. Only this payment will be retried.</p>
            <dl className="mt-3 space-y-2 rounded-[8px] bg-[#f6f8f6] px-3 py-3 text-sm">
              <div className="flex justify-between"><dt className="text-[#4e6358]">Employee</dt><dd>Femi Balogun</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Account</dt><dd>Zenith Bank •• 6791</dd></div>
              <div className="flex justify-between"><dt className="text-[#4e6358]">Retry amount</dt><dd className="font-medium text-[#1a6849]">₦145,000</dd></div>
            </dl>
            <div className="mt-3 flex gap-2 rounded-[6px] bg-[#eef5fb] px-3 py-2.5">
              <img src="/icons/records/info-blue.svg" alt="" className="mt-0.5 size-4" />
              <p className="text-sm text-[#245c85]">The four completed payments will stay unchanged.</p>
            </div>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" className={quiet} onClick={() => setRetryOpen(false)}>Cancel</button>
              <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { portal.setPayrollPhase("retry-pending"); setRetryOpen(false); }}>Retry ₦145,000</button>
            </div>
          </div>
        </div>
      ) : null}

      {tracking ? (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#f3f5f0] px-4 py-3 text-sm text-[#4e6358]">
          <img src="/icons/payroll/lock.svg" alt="" className="mt-0.5 size-[18px] shrink-0" />
          <div>
            <p className="font-medium text-[#162e25]">Approved by {portal.approver}</p>
            <p>29 Nov 2026 at {paid ? "09:42" : "09:30"} WAT · Amounts locked for November</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SummaryCard({ label, value, mint }: { label: string; value: string; mint?: boolean }) {
  return (
    <div className={`rounded-[11px] border border-[#dfe5dd] px-4 py-4 ${mint ? "bg-[#e7f2e4]" : "bg-[#f8f9f6]"}`}>
      <p className="text-[13px] font-medium text-[#52655b]">{label}</p>
      <p className="mt-1 text-[23px] font-semibold text-[#142e24]">{value}</p>
    </div>
  );
}

function Pill({ value }: { value: string }) {
  const fail = value === "Failed";
  const warn = value === "Pending";
  const info = value === "Scheduled" || value === "Processing";
  return (
    <span className={`inline-flex h-[22px] items-center gap-1.5 rounded px-2 text-[11px] font-medium ${fail ? "bg-[#fceaec] text-[#a32935]" : warn ? "bg-[#fff4e8] text-[#9a6700]" : info ? "bg-[#eef5fb] text-[#3b6ea5]" : "bg-[#e1f4ef] text-[#1a6849]"}`}>
      <span className={`size-[5px] rounded-full ${fail ? "bg-[#a32935]" : warn ? "bg-[#c2410c]" : info ? "bg-[#3b6ea5]" : "bg-[#1a6849]"}`} />
      {value}
    </span>
  );
}

const quiet = "inline-flex h-9 items-center rounded-lg border border-[#dfe5df] bg-white px-3 text-sm font-medium text-[#162e25]";

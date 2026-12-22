"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import { payrollWithdrawals, salaryPeople, type PayrollPhase } from "@/lib/salary-data";
import { usePortal } from "@/components/portal/store";

const phases: PayrollPhase[] = [
  "pending-transfer", "ready", "delivery-failed", "response-delayed", "payroll-check", "awaiting-report", "report-check",
  "wrong-report", "empty-report", "difference", "reconciled", "upload", "wrong-cycle", "record-errors", "empty-file",
  "file-check", "missing-id", "bank-check", "pending-withdrawal", "discrepancy", "funding-gap", "no-employees",
  "no-payment", "review-changes", "approval", "awaiting-approval", "scheduled", "processing", "partial", "paid", "failed", "retry-pending",
];

export default function PayrollClosePage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading payroll close…</p>}>
      <PayrollClose />
    </Suspense>
  );
}

function PayrollClose() {
  const portal = usePortal();
  const params = useSearchParams();
  const requested = params.get("state");
  useEffect(() => {
    if (requested && phases.includes(requested as PayrollPhase)) portal.setPayrollPhase(requested as PayrollPhase);
    // Apply a designed review state from the query string once per value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requested]);
  if (params.get("cycle") === "October") return <EmptyCycle />;
  if (portal.salaryPayer === "wageet" && portal.salaryEnabled) return <SalaryClose />;
  return <DeductionClose />;
}

function EmptyCycle() {
  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold text-[#162e25]">Payroll close</h1>
          <p className="mt-1 text-sm text-[#4e6358]">No employee withdrawals were settled during this payroll cycle.</p>
        </div>
        <span className="w-fit rounded-full bg-[#f4f5ef] px-3 py-1 text-xs font-medium text-[#526459]">No withdrawals</span>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Card label="Payroll cycle" value="October 2026" />
        <Card label="Settled deductions" value="₦0" mint />
        <Card label="Employees" value="0 employees" />
      </div>
      <section className="mt-4 rounded-2xl border border-[#e4e4e7] p-4">
        <p className="font-medium text-[#162e25]">No adjustments needed</p>
        <p className="mt-1 text-sm text-[#4e6358]">Run October payroll as usual. There are no withdrawals to deduct this month.</p>
        <Link href="/dashboard/payroll-close" className={`${primary} mt-3`}>View November</Link>
      </section>
    </div>
  );
}

function DeductionClose() {
  const portal = usePortal();
  const phase = portal.payrollPhase;
  const [exportOpen, setExportOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const deducted = salaryPeople.filter((person) => person.withdrawn > 0);
  const comparison = phase === "reconciled" || phase === "difference";
  const copy = deductionCopy(phase, portal.deductionDelivery);

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold text-[#162e25]">Payroll close</h1>
          <p className="mt-1 text-sm text-[#4e6358]">{copy.body}</p>
        </div>
        <span className="w-fit rounded-full bg-[#e7f6ee] px-3 py-1 text-xs font-medium text-[#17803d]">{copy.badge}</span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {comparison ? (
          <>
            <Card label={phase === "difference" ? "Net pay before Wageet" : "Take-home pay for 4 employees"} value="₦475,000" />
            <Card label="Already paid" value="₦90,000" mint />
            <Card label={phase === "difference" ? "Reconciliation" : "Due to these 4 employees"} value={phase === "difference" ? "1 missing amount" : "₦385,000"} />
          </>
        ) : (
          <>
            <Card label="Payroll cycle" value="November 2026" />
            <Card label="Settled deductions" value={phase === "pending-transfer" ? "₦85,000" : "₦90,000"} mint />
            <Card label="Employees" value="4 employees" />
          </>
        )}
      </div>

      <section className="mt-4 rounded-2xl border border-[#e4e4e7] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="font-medium text-[#162e25]">{copy.title}</p>
            <p className="mt-1 text-sm text-[#4e6358]">{copy.detail}</p>
          </div>
          {phase === "ready" ? <Link href="/integrations/payroll-deductions" className="shrink-0 text-sm font-medium text-[#1a6849]">Change method</Link> : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {phase === "pending-transfer" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("ready")}>Check status</button> : null}
          {phase === "payroll-check" ? <button type="button" className={quiet} onClick={() => portal.setPayrollPhase("response-delayed")}>Check status</button> : null}
          {phase === "response-delayed" ? <button type="button" className={quiet} onClick={() => portal.setPayrollPhase("delivery-failed")}>Check status</button> : null}
          {phase === "response-delayed" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("reconciled")}>Use payroll response</button> : null}
          {phase === "delivery-failed" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("payroll-check")}>Retry delivery</button> : null}
          {phase === "awaiting-report" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("report-check")}>Choose report</button> : null}
          {phase === "report-check" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("difference")}>Finish check</button> : null}
          {phase === "wrong-report" || phase === "empty-report" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("report-check")}>Choose another file</button> : null}
          {phase === "difference" ? <button type="button" className={primary} onClick={() => portal.confirmPayrollReport()}>Upload corrected report</button> : null}
          {phase === "reconciled" ? <button type="button" className={quiet} onClick={() => setExportOpen((open) => !open)}>Export report</button> : null}
        </div>
        {exportOpen ? (
          <div className="mt-3 w-full max-w-xs rounded-xl border border-[#e4e4e7] bg-white p-1 shadow-lg">
            {[
              ["Export PDF", "A formatted report for your records."],
              ["Export CSV", "One row per employee for analysis."],
              ["Export Excel", "Open the payment list in Excel."],
            ].map(([label, note]) => (
              <button key={label} type="button" className="block w-full rounded-lg px-3 py-2 text-left hover:bg-[#f4f6f3]" onClick={() => { setExportOpen(false); setExported(true); }}>
                <span className="block text-sm font-medium text-[#162e25]">{label}</span>
                <span className="block text-xs text-[#4e6358]">{note}</span>
              </button>
            ))}
          </div>
        ) : null}
        {exported ? <p className="mt-3 text-sm text-[#17803d]">Deductions exported. The report includes the November comparison.</p> : null}
      </section>

      <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
        <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-[#162e25]">{comparison ? "Payroll comparison" : "Employee payouts"}</h2>
            <p className="text-sm text-[#4e6358]">{comparison ? "Compare settled withdrawals with the deductions in your payroll." : "Only settled withdrawals count. Failed and reversed transfers are excluded."}</p>
          </div>
          <Link href="/transactions" className="text-sm font-medium text-[#1a6849]">View withdrawals</Link>
        </div>
        <div className="max-w-full overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="bg-[#f3f5f0] text-xs text-[#52655b]">
                {(comparison ? ["Employee", "Net before Wageet", "Wageet paid", "In payroll", "Due on payday", "Status"] : ["Employee", "Payroll ID", "Withdrawals", "Already paid", "Status"]).map((heading) => (
                  <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(comparison ? salaryPeople : deducted).map((person) => {
                const missing = phase === "difference" && person.name === "Femi Balogun";
                const pending = phase === "pending-transfer" && person.name === "Femi Balogun";
                return (
                  <tr key={person.payrollId} className="border-t border-[#eef1ec]">
                    <td className="px-4 py-3 font-medium">{person.name}</td>
                    {comparison ? (
                      <>
                        <td className="px-4 py-3">{naira(person.takeHome)}</td>
                        <td className="px-4 py-3">{person.withdrawn ? naira(person.withdrawn) : "₦0"}</td>
                        <td className="px-4 py-3">{missing ? "₦0" : naira(person.pay)}</td>
                        <td className="px-4 py-3">{naira(person.pay)}</td>
                        <td className="px-4 py-3"><Pill value={missing ? "Missing" : "Matched"} /></td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3">{person.payrollId}</td>
                        <td className="px-4 py-3">{pending ? "1 pending" : person.withdrawals}</td>
                        <td className="px-4 py-3">{pending ? "₦0" : naira(person.withdrawn)}</td>
                        <td className="px-4 py-3"><Pill value={pending ? "Pending" : phase === "awaiting-report" || phase === "report-check" ? "Exported" : "Ready"} /></td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {phase === "ready" ? (
        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#f4f6f3] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[#162e25]">Withdrawals closed on 28 Nov at 23:59 WAT</p>
            <p className="text-sm text-[#4e6358]">{portal.deductionDelivery === "api" ? "Sending locks the deductions for November. You’ll pay salaries in your payroll system." : "Downloading locks the deductions for November. Import the file only once."}</p>
          </div>
          <button type="button" className={primary} onClick={() => portal.downloadDeductions()}>{portal.deductionDelivery === "api" ? "Send deductions" : "Download payroll file"}</button>
        </div>
      ) : null}
    </div>
  );
}

function SalaryClose() {
  const portal = usePortal();
  const raw = portal.payrollPhase;
  const phase = raw === "ready" || raw === "pending-transfer" || raw === "reconciled" ? (portal.salarySource === "file" ? "upload" : "approval") : raw;
  const [withdrawalsOpen, setWithdrawalsOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const locked = ["scheduled", "processing", "partial", "paid", "failed", "retry-pending"].includes(phase);
  const blocked = ["missing-id", "bank-check", "pending-withdrawal", "discrepancy", "funding-gap", "upload", "wrong-cycle", "record-errors", "empty-file", "file-check", "no-employees"].includes(phase);
  const canApprove = !blocked && !locked && (phase === "approval" || phase === "review-changes") && portal.approver === portal.profile.name;
  const copy = salaryCopy(phase, portal.approver, portal.salaryFinal, portal.salarySource);
  const upload = phase === "upload" || phase === "wrong-cycle" || phase === "record-errors" || phase === "empty-file" || phase === "file-check" || phase === "no-employees";

  if (phase === "scheduled") {
    return (
      <div className="px-4 py-5 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-[26px] font-semibold text-[#162e25]">Salaries scheduled</h1>
            <p className="mt-1 text-sm text-[#4e6358]">Acme Foods Ltd · 30 Nov 2026 · PAY-NOV-2026</p>
          </div>
          <span className="w-fit rounded-full bg-[#eef5fb] px-3 py-1 text-xs font-medium text-[#3b6ea5]">Scheduled</span>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <Card label="Employees" value="5 employees" />
          <Card label="Funds reserved" value="₦465,000" mint />
          <Card label="Payday" value="30 Nov 2026" />
        </div>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#e7f6ee] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[#162e25]">Payment approved by {portal.approver}</p>
            <p className="text-sm text-[#4e6358]">₦465,000 is reserved. Wageet will pay these 5 employees on 30 Nov. Cancel before processing to make changes.</p>
          </div>
          <button type="button" className={quiet} onClick={() => setCancelOpen(true)}>Cancel schedule</button>
        </div>
        <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
          <div className="px-4 py-3">
            <h2 className="font-semibold text-[#162e25]">Salary payments</h2>
            <p className="text-sm text-[#4e6358]">Transfers are scheduled for the verified bank accounts below.</p>
          </div>
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="bg-[#f3f5f0] text-xs text-[#52655b]">
                  {["Employee", "Bank account", "Payment date", "Payment amount", "Status"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {salaryPeople.map((person) => (
                  <tr key={person.payrollId} className="border-t border-[#eef1ec]">
                    <td className="px-4 py-3 font-medium">{person.name}<span className="block text-xs font-normal text-[#526459]">{person.payrollId}</span></td>
                    <td className="px-4 py-3">{person.bank}</td>
                    <td className="px-4 py-3">30 Nov 2026</td>
                    <td className="px-4 py-3">{naira(person.pay)}</td>
                    <td className="px-4 py-3"><Pill value="Scheduled" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#f4f6f3] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[#162e25]">Approved by {portal.approver}</p>
            <p className="text-sm text-[#4e6358]">29 Nov 2026 at 09:30 WAT · Amounts locked for November</p>
          </div>
          <Link href="/transactions/salaries" className={primary}>Track payments</Link>
        </div>
        {cancelOpen ? <Dialog title="Cancel scheduled salaries?" body="The reserved ₦465,000 will be available again. You’ll need to approve the run before it can be scheduled." confirm="Cancel schedule" onClose={() => setCancelOpen(false)} onConfirm={() => { portal.cancelSalarySchedule(); setCancelOpen(false); }} /> : null}
      </div>
    );
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold text-[#162e25]">Payroll close</h1>
          <p className="mt-1 text-sm text-[#4e6358]">Acme Foods Ltd · 1–30 November 2026 · Payday 30 Nov 2026</p>
        </div>
        <span className="w-fit rounded-full bg-[#e7f6ee] px-3 py-1 text-xs font-medium text-[#17803d]">{copy.badge}</span>
      </div>

      {upload ? (
        <section className="mt-4 rounded-2xl border border-[#e4e4e7] p-4">
          <p className="font-medium text-[#162e25]">{copy.title}</p>
          <p className="mt-1 text-sm text-[#4e6358]">{copy.detail}</p>
          {phase === "no-employees" ? (
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={primary} onClick={() => portal.setPayrollPhase("approval")}>Sync payroll</button>
              <button type="button" className={quiet} onClick={() => portal.setPayrollPhase("upload")}>Upload a file</button>
            </div>
          ) : (
            <>
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
                <div><dt className="text-[#4e6358]">Employee identifier</dt><dd>Payroll ID</dd></div>
                <div><dt className="text-[#4e6358]">Amount column</dt><dd>{portal.salaryFinal ? "Final payment (NGN)" : "Take-home pay (NGN)"}</dd></div>
                <div><dt className="text-[#4e6358]">Pay period</dt><dd>1–30 Nov 2026</dd></div>
              </dl>
              <div className="mt-4 rounded-xl border border-dashed border-[#d5ddd6] bg-[#f7f8f6] px-4 py-6 text-center">
                <p className="text-sm text-[#4e6358]">{phase === "file-check" ? "Checking 5 salary records · Acme_November_2026.xlsx" : "Drop an Excel or CSV file here."}</p>
                {phase === "file-check" ? (
                  <button type="button" className={`${primary} mt-3`} onClick={() => portal.setPayrollPhase("approval")}>Finish check</button>
                ) : (
                  <button type="button" className={`${primary} mt-3`} onClick={() => portal.setPayrollPhase(phase === "upload" ? "file-check" : phase === "wrong-cycle" ? "record-errors" : phase === "record-errors" ? "empty-file" : "file-check")}>
                    {phase === "upload" ? "Choose file" : "Choose another file"}
                  </button>
                )}
              </div>
            </>
          )}
        </section>
      ) : (
        <>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Card label="Take-home pay" value="₦555,000" />
            <Card label="Already paid through Wageet" value="₦90,000" mint />
            <Card label="Due on payday" value="₦465,000" />
          </div>
          <section className="mt-4 rounded-2xl bg-[#e7f6ee] px-4 py-3">
            <p className="font-medium text-[#162e25]">{copy.title}</p>
            <p className="mt-1 text-sm text-[#4e6358]">{copy.detail}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {phase === "missing-id" ? <button type="button" className={primary} onClick={() => setMatchOpen(true)}>Match employee</button> : null}
              {phase === "bank-check" ? <button type="button" className={primary} onClick={() => setVerifyOpen(true)}>Verify account</button> : null}
              {phase === "pending-withdrawal" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("approval")}>Check status</button> : null}
              {phase === "discrepancy" ? <button type="button" className={primary} onClick={() => portal.setPayrollPhase("approval")}>Sync again</button> : null}
              {phase === "funding-gap" ? <Link href="/dashboard/add-funds" className={primary}>Add funds</Link> : null}
            </div>
          </section>
        </>
      )}

      {!upload && phase !== "no-payment" ? (
        <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
          <div className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[#162e25]">5 employees</h2>
              <p className="text-sm text-[#4e6358]">{portal.salaryFinal ? (portal.salarySource === "file" ? "Acme_November_2026.xlsx · Checked on 29 Nov at 09:15 WAT" : "Acme payroll API · Final amounts after withdrawals") : portal.salarySource === "file" ? "Acme_November_2026.xlsx · Checked on 29 Nov at 09:15 WAT" : "Acme payroll API · Take-home pay after regular deductions"}</p>
            </div>
            <button type="button" className="text-sm font-medium text-[#1a6849]" onClick={() => setWithdrawalsOpen(true)}>View withdrawals</button>
          </div>
          <div className="max-w-full overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="bg-[#f3f5f0] text-xs text-[#52655b]">
                  {(portal.salaryFinal ? ["Employee", "Verified account", "Already paid", "Final amount", "Status"] : ["Employee", "Verified account", "Take-home pay", "Already paid", "To pay", "Status"]).map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {salaryPeople.map((person) => (
                  <tr key={person.payrollId} className="border-t border-[#eef1ec]">
                    <td className="px-4 py-3 font-medium">{person.name}<span className="block text-xs font-normal text-[#526459]">{phase === "missing-id" && person.name === "Femi Balogun" ? "No payroll ID" : person.payrollId}</span></td>
                    <td className="px-4 py-3">{phase === "bank-check" && person.name === "Femi Balogun" ? "Verification needed" : person.bank}</td>
                    {portal.salaryFinal ? null : <td className="px-4 py-3">{naira(person.takeHome)}</td>}
                    <td className="px-4 py-3">{person.withdrawn ? naira(person.withdrawn) : "₦0"}</td>
                    <td className="px-4 py-3">{naira(person.pay)}</td>
                    <td className="px-4 py-3"><Pill value={blocked && person.name === "Femi Balogun" ? "Needs review" : locked ? "Scheduled" : "Ready"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {phase === "no-payment" ? <p className="mt-4 rounded-2xl bg-[#f4f6f3] px-4 py-3 text-sm text-[#4e6358]">There is no outstanding balance for this cycle.</p> : null}

      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#f4f6f3] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-[#162e25]">{portal.approver} · Payment approver</p>
          <p className="text-sm text-[#4e6358]">{locked ? "This payroll has already been approved. Payment amounts are locked." : blocked ? "Resolve the flagged record before approval." : "Only this person can approve all 5 salaries for 30 Nov. Approval locks the amounts."}</p>
        </div>
        {locked ? (
          <Link href="/transactions/salaries" className={primary}>View salary payments</Link>
        ) : phase === "approval" || phase === "review-changes" || phase === "awaiting-approval" ? (
          portal.approver === portal.profile.name ? (
            <button type="button" disabled={!canApprove} className={`${primary} disabled:bg-[#e7ebe4] disabled:text-[#66776e]`} onClick={() => portal.approveSalaries()}>Approve and schedule</button>
          ) : (
            <button type="button" className={primary} onClick={() => portal.setPayrollPhase("awaiting-approval")}>Send for approval</button>
          )
        ) : (
          <button type="button" disabled className={`${primary} disabled:bg-[#e7ebe4] disabled:text-[#66776e]`}>Approve and schedule</button>
        )}
      </div>

      {withdrawalsOpen ? <WithdrawalsDialog onClose={() => setWithdrawalsOpen(false)} /> : null}
      {cancelOpen ? <Dialog title="Cancel scheduled salaries?" body="The reserved ₦465,000 will be available again. You’ll need to approve the run before it can be scheduled." confirm="Cancel schedule" onClose={() => setCancelOpen(false)} onConfirm={() => { portal.cancelSalarySchedule(); setCancelOpen(false); }} /> : null}
      {matchOpen ? <Dialog title="Match Femi Balogun?" body="Link Wageet ID ACM-0051 to Femi Balogun in payroll (EMP-0126). This match will also apply to future cycles." confirm="Confirm match" onClose={() => setMatchOpen(false)} onConfirm={() => { portal.matchFemi(); setMatchOpen(false); }} /> : null}
      {verifyOpen ? <Dialog title="Verify Femi Balogun’s account?" body="Confirm Zenith Bank •• 6791 belongs to Femi Balogun before including this payment." confirm="Verify account" onClose={() => setVerifyOpen(false)} onConfirm={() => { portal.setPayrollPhase("approval"); setVerifyOpen(false); }} /> : null}
    </div>
  );
}

function deductionCopy(phase: string, delivery: string) {
  if (phase === "pending-transfer") return { badge: "1 pending", body: "Check what employees received through Wageet before you send the amounts to payroll.", title: "One withdrawal is still processing", detail: "Femi Balogun’s ₦5,000 transfer is awaiting bank confirmation. Check again before closing payroll." };
  if (phase === "delivery-failed") return { badge: "Delivery failed", body: "The payroll connection was unavailable. Your November amounts are still locked.", title: "Payroll received no records", detail: "Acme payroll confirmed it received none of the 4 records. Retry this batch to send the same deductions." };
  if (phase === "response-delayed") return { badge: "Response delayed", body: "Wageet is checking the amounts in your connected payroll system.", title: "Payroll hasn’t confirmed receipt", detail: "Check the original delivery before trying again. Checking the status won’t resend the deductions." };
  if (phase === "payroll-check") return { badge: "Payroll check", body: "Wageet is checking the amounts in your connected payroll system.", title: "Waiting for Acme payroll", detail: "Your November amounts are locked. The comparison will appear here when payroll responds." };
  if (phase === "wrong-report") return { badge: "Wrong cycle", body: "Check that PaidHR applied the right deduction to each employee.", title: "This report is for October", detail: "Choose the November report for Acme Foods Ltd." };
  if (phase === "empty-report") return { badge: "Empty report", body: "Check that PaidHR applied the right deduction to each employee.", title: "No payroll rows found", detail: "Choose a report with the 4 employee records." };
  if (phase === "report-check") return { badge: "Report check", body: "Check that PaidHR applied the right deduction to each employee.", title: "Checking payroll report", detail: "Acme_November_2026.xlsx" };
  if (phase === "awaiting-report") return { badge: "Awaiting report", body: "Check that PaidHR applied the right deduction to each employee.", title: "November payroll file downloaded · Amounts locked", detail: "Import the workbook once under Payroll → Changes → Bulk Payroll Change. Then export the updated payroll report." };
  if (phase === "difference") return { badge: "1 difference", body: "Correct the missing deduction before approving November salaries.", title: "Femi Balogun’s ₦5,000 deduction is missing", detail: "Add it to Femi’s record in PaidHR. Keep the other three records unchanged, then upload the corrected report." };
  if (phase === "reconciled") return { badge: "Reconciled", body: "Your payroll matches the settled withdrawals for November.", title: "All 4 deductions match", detail: "Pay ₦465,000 in total. These 4 employees receive ₦385,000. Chidi made no early withdrawals and receives ₦80,000." };
  return { badge: "Ready to send", body: "Check what employees received through Wageet before you send the amounts to payroll.", title: delivery === "api" ? "Acme payroll API" : "PaidHR workbook", detail: delivery === "api" ? "Send deductions directly to payroll and check the results automatically." : "Import the downloaded file into PaidHR as a one-off payroll change." };
}

function salaryCopy(phase: string, approver: string, finalAmounts = false, source = "api") {
  if (phase === "file-check") return { badge: "Checking payroll", title: "Checking payroll", detail: "Checking 5 salary records from Acme_November_2026.xlsx." };
  if (phase === "upload") return { badge: "Awaiting payroll", title: "Upload payroll file", detail: finalAmounts ? "Enter what each employee should receive after early withdrawals. Wageet checks the amounts and pays them unchanged." : "Provide take-home pay before Wageet withdrawals. Wageet will subtract only what employees have already received." };
  if (phase === "wrong-cycle") return { badge: "Wrong cycle", title: "This file covers October 2026", detail: "Choose a November payroll file for Acme Foods Ltd. No payments have been scheduled." };
  if (phase === "record-errors") return { badge: "Record errors", title: "Two rows need attention", detail: "Keep one record for EMP-0126. Add the payroll ID for Chidi Nwosu." };
  if (phase === "empty-file") return { badge: "Empty file", title: "This file contains no salary rows", detail: "Add one row for every employee included in this run, then choose the updated file." };
  if (phase === "no-employees") return { badge: "No records", title: "No payroll records yet", detail: "Sync employee IDs and take-home pay for November before scheduling salaries." };
  if (phase === "missing-id") return { badge: "Missing ID", title: "Femi Balogun has no payroll ID", detail: "Link the matching payroll record before approving this run." };
  if (phase === "bank-check") return { badge: "Bank check", title: "Femi Balogun’s bank account needs verification", detail: "Confirm the account holder before including this payment." };
  if (phase === "pending-withdrawal") return { badge: "Pending withdrawal", title: "One withdrawal is awaiting bank confirmation", detail: "Femi’s ₦5,000 is excluded until the bank responds. The final salary amount is on hold." };
  if (phase === "discrepancy") return { badge: "Pay discrepancy", title: "Femi’s final amount is ₦5,000 too high", detail: "Acme payroll supplied ₦150,000. Femi already received ₦5,000. Correct the source to ₦145,000, then sync again." };
  if (phase === "funding-gap") return { badge: "Funding needed", title: "Add ₦55,000 to cover this payroll", detail: "You have ₦410,000 available. After you add funds, you’ll return here to approve the same run." };
  if (phase === "no-payment") return { badge: "No payment", title: "No salary transfers needed", detail: "The four employees in this run have already received their full take-home pay." };
  if (phase === "review-changes") return { badge: "Review changes", title: "The schedule was cancelled", detail: "The reserved funds are available again. Check the latest payroll amounts and approve before rescheduling." };
  if (phase === "awaiting-approval") return { badge: "Awaiting approval", title: "Sent for approval", detail: `The payroll approver has been notified. No payment is scheduled until ${approver} approves.` };
  if (phase === "scheduled") return { badge: "Scheduled", title: "Payment approved", detail: "₦465,000 is reserved. Wageet will pay these 5 employees on 30 Nov. Cancel before processing to make changes." };
  if (phase === "processing" || phase === "paid" || phase === "failed") return { badge: "Approved", title: "This payroll has already been approved", detail: "Payment amounts are locked. Open the current run to track progress." };
  if (finalAmounts && (phase === "approval" || phase === "review-changes")) return { badge: "Ready for approval", title: "Final payment amounts verified", detail: "Wageet will send the supplied amounts unchanged. The ₦90,000 in early withdrawals is already accounted for." };
  return { badge: "Ready for approval", title: "₦465,000 available for payroll", detail: source === "file" ? "Wageet reserves this amount on approval. Keep other salary transfers turned off." : "Wageet reserves this amount on approval. Keep other salary transfers turned off." };
}

function WithdrawalsDialog({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative z-10 max-h-[80vh] w-full max-w-[560px] overflow-auto rounded-2xl bg-white p-5">
        <h2 className="text-xl font-semibold text-[#142e24]">Settled withdrawals</h2>
        <p className="mt-1 text-sm text-[#52655b]">Only completed withdrawals reduce November salaries.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead><tr className="text-xs text-[#52655b]">{["Employee", "Reference", "Paid on", "Amount"].map((heading) => <th key={heading} className="py-2 font-medium">{heading}</th>)}</tr></thead>
            <tbody>
              {payrollWithdrawals.map((row) => (
                <tr key={row.reference} className="border-t border-[#eef1ec]">
                  <td className="py-2">{row.name}</td>
                  <td className="py-2">{row.reference}</td>
                  <td className="py-2">{row.date}</td>
                  <td className="py-2">{naira(row.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button type="button" className={`${primary} mt-4`} onClick={onClose}>Done</button>
      </div>
    </div>
  );
}

function Dialog({ title, body, confirm, onClose, onConfirm }: { title: string; body: string; confirm: string; onClose: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-[492px] rounded-2xl bg-white p-6">
        <h2 className="text-2xl font-semibold text-[#142e24]">{title}</h2>
        <p className="mt-2 text-sm text-[#52655b]">{body}</p>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button type="button" className={quiet} onClick={onClose}>Cancel</button>
          <button type="button" className={primary} onClick={onConfirm}>{confirm}</button>
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, mint }: { label: string; value: string; mint?: boolean }) {
  return (
    <div className={`rounded-[11px] border border-[#dfe5dd] px-4 py-4 ${mint ? "bg-[#e7f2e4]" : "bg-[#f8f9f6]"}`}>
      <p className="text-[13px] font-medium text-[#52655b]">{label}</p>
      <p className="mt-1 text-[23px] font-semibold text-[#142e24]">{value}</p>
    </div>
  );
}

function Pill({ value }: { value: string }) {
  const tone = value === "Pending" || value === "Missing" || value === "Needs review" ? "bg-[#fff4e8] text-[#9a6700]" : value === "Scheduled" ? "bg-[#eef5fb] text-[#3b6ea5]" : "bg-[#e7f6ee] text-[#17803d]";
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${tone}`}>{value}</span>;
}

const primary = "inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white";
const quiet = "inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium text-[#162e25]";

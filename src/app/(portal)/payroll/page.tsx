"use client";

import Link from "next/link";
import { useState } from "react";
import { naira } from "@/lib/mock-data";
import { octoberSalaries, payrollWithdrawals, salaryPeople, septemberSalaries } from "@/lib/salary-data";
import { usePortal } from "@/components/portal/store";

const cycles = ["November 2026", "October 2026", "September 2026"];

export default function PayrollRunsPage() {
  const portal = usePortal();
  const [cycle, setCycle] = useState(cycles[0]);
  const history = cycle !== "November 2026";
  const wageetPays = portal.salaryPayer === "wageet" && portal.salaryEnabled;

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-[-0.4px] text-[#162e25]">{cycle} payroll</h1>
          <p className="mt-1 text-sm text-[#4e6358]">
            {history ? `${portal.workspaceName} · Completed payroll` : wageetPays ? `${portal.workspaceName} · Wageet pays the remaining salaries` : `${portal.workspaceName} · Your organisation pays salaries`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex h-9 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm text-[#162e25]">{history ? (cycle === "October 2026" ? "As of 31 October 2026" : "As of 30 September 2026") : wageetPays && ["processing", "partial", "failed", "retry-pending", "paid"].includes(portal.payrollPhase) ? "As of 30 November 2026" : "As of 29 November 2026"}</span>
          <select className="h-9 rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm" value={cycle} onChange={(event) => setCycle(event.target.value)}>
            {cycles.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      {history ? <History cycle={cycle} /> : wageetPays ? <WageetRun /> : <OrganisationRun />}
    </div>
  );
}

function OrganisationRun() {
  const portal = usePortal();
  const phase = portal.payrollPhase;
  const pending = phase === "pending-transfer";
  const banner = phase === "reconciled"
    ? { title: "November payroll matched", body: "Pay ₦465,000 through your payroll system. This includes ₦385,000 for 4 employees and ₦80,000 for Chidi.", action: "View payroll results", settings: "View payroll settings" }
    : phase === "payroll-check" || phase === "response-delayed" || phase === "delivery-failed"
      ? { title: "Waiting for Acme payroll", body: "Check the original batch before you send anything else.", action: "Check delivery", settings: "View payroll settings" }
      : phase === "awaiting-report" || phase === "report-check" || phase === "difference" || phase === "wrong-report" || phase === "empty-report"
        ? { title: "Confirm the amounts in PaidHR", body: "Upload the updated payroll report to check all 4 employees.", action: "Continue payroll close", settings: "View payroll settings" }
        : pending
          ? { title: "Waiting for bank confirmation", body: "The pending ₦5,000 is excluded until the transfer settles.", action: "Check pending transfer", settings: "Payroll settings" }
          : { title: "November withdrawals are closed", body: "Send the settled amounts for 4 employees to payroll before approving salaries.", action: "Open payroll close", settings: "Payroll settings" };
  const status = phase === "reconciled" ? "Reconciled" : pending ? "1 pending" : phase === "awaiting-report" || phase === "report-check" || phase === "difference" ? "Awaiting report" : phase === "payroll-check" || phase === "response-delayed" || phase === "delivery-failed" ? "Awaiting response" : "Ready to close";
  return (
    <>
      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#eef5fb] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-[#162e25]">{banner.title}</p>
          <p className="text-sm text-[#4e6358]">{banner.body}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/settings/payroll/payments" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium">{banner.settings}</Link>
          <Link href="/dashboard/payroll-close" className="inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white">{banner.action}</Link>
        </div>
      </div>
      <CycleStrip status={status} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Early withdrawals" value={pending ? "₦85,000" : "₦90,000"} note={pending ? "Paid to 3 employees" : "Paid to 4 employees"} />
        {phase === "reconciled" ? <Stat label="Due on payday" value="₦465,000" note="5 employees" /> : <Stat label="Withdrawals requested" value="₦90,000" note="5 requests this cycle" />}
        {phase === "reconciled" ? <Stat label="Salaries paid" value="₦0" note="Pay in your payroll system" /> : <Stat label="Pending withdrawals" value={pending ? "₦5,000" : "₦0"} note={pending ? "Awaiting bank confirmation" : "No transfers in progress"} />}
        <Stat label="Funding received" value="₦500,000" note="1 confirmed top-up" />
        <Stat label="Available balance" value={pending ? "₦415,000" : "₦410,000"} note="NGN" />
      </div>
      <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h2 className="font-semibold text-[#162e25]">Employee withdrawals</h2>
            <p className="text-sm text-[#4e6358]">From Wageet · Each row is a withdrawal. Payroll combines them by employee.</p>
          </div>
          <Link href="/transactions" className="text-sm font-medium text-[#1a6849]">View withdrawals</Link>
        </div>
        <Table headers={["Employee", "Reference", "Date", "Amount", "Status"]} rows={payrollWithdrawals.map((row) => [row.name, row.reference, row.date, naira(row.amount), "Successful"])} />
      </section>
    </>
  );
}

function WageetRun() {
  const portal = usePortal();
  const phase = portal.payrollPhase;
  const upload = phase === "upload" || phase === "wrong-cycle" || phase === "record-errors" || phase === "empty-file" || phase === "file-check" || phase === "no-employees";
  const ready = phase === "approval" || phase === "ready" || phase === "review-changes";
  const banner = phase === "awaiting-approval"
    ? { title: "Waiting for payroll approval", body: "Only the assigned approver can schedule November payments. You can still review the amounts.", action: "View payroll" }
    : phase === "funding-gap"
      ? { title: "Top up before approving salaries", body: "Add ₦55,000 to cover all 5 payments. You’ll return to payroll before anything is scheduled.", action: "Add ₦55,000" }
      : phase === "scheduled"
        ? { title: "Salary payments scheduled", body: "₦465,000 is reserved for 5 employees. No further approval is needed unless the payroll changes.", action: "View scheduled payroll" }
        : phase === "processing"
          ? { title: "Salary payments are processing", body: "The bank is processing 5 salary payments.", action: "Track payments" }
          : phase === "partial"
            ? { title: "One transfer is pending", body: "Check Femi Balogun’s transfer before taking further action.", action: "Track payments" }
            : phase === "failed"
              ? { title: "One payment needs attention", body: "The bank confirmed that Femi Balogun’s transfer failed. Retry only this payment.", action: "Review failed payment" }
              : phase === "retry-pending"
                ? { title: "Retry in progress", body: "The other four employees have already been paid.", action: "Track payments" }
                : phase === "paid"
                  ? { title: "November payroll complete", body: "Wageet paid ₦465,000 in salaries after ₦90,000 in early withdrawals.", action: "View salary payments" }
                  : upload
                    ? { title: "November salary file needed", body: "Upload take-home pay before early withdrawals. Wageet will calculate the amount to pay each employee.", action: "Upload payroll" }
                    : { title: "November payroll is ready", body: "Take-home pay is ₦555,000. After ₦90,000 in early withdrawals, ₦465,000 remains to pay on 30 November.", action: "Review payroll" };
  const href = phase === "funding-gap" ? "/dashboard/add-funds" : phase === "scheduled" ? "/dashboard/payroll-close" : phase === "processing" || phase === "partial" || phase === "failed" || phase === "retry-pending" || phase === "paid" ? "/transactions/salaries" : "/dashboard/payroll-close";
  const status = upload ? "Awaiting file" : ready ? "Ready for approval" : phase === "awaiting-approval" ? "Awaiting approval" : phase === "funding-gap" ? "Funding needed" : phase === "paid" ? "Paid" : phase === "failed" ? "1 failed" : phase === "partial" ? "Partially paid" : phase === "retry-pending" ? "Retry pending" : phase === "processing" ? "Processing" : phase === "scheduled" ? "Scheduled" : "Ready for approval";
  const paidOut = phase === "paid" ? "₦465,000" : phase === "partial" || phase === "failed" || phase === "retry-pending" ? "₦320,000" : "₦0";
  return (
    <>
      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#eef5fb] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-[#162e25]">{banner.title}</p>
          <p className="text-sm text-[#4e6358]">{phase === "awaiting-approval" ? `${banner.body} ${portal.approver}` : banner.body}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {phase === "funding-gap" ? <Link href="/dashboard/payroll-close" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium">Review payroll</Link> : <Link href="/settings/payroll/payments" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium">Payroll settings</Link>}
          <Link href={href} className="inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white">{banner.action}</Link>
        </div>
      </div>
      <CycleStrip status={status} />
      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Early withdrawals" value="₦90,000" note="Paid to 4 employees" />
        {phase === "processing" || phase === "partial" || phase === "failed" || phase === "retry-pending" || phase === "paid" ? <Stat label="Salaries paid" value={paidOut} note={phase === "paid" ? "All 5 employees" : phase === "processing" ? "0 of 5 employees" : "4 of 5 employees"} /> : <Stat label="Due on payday" value={upload ? "—" : "₦465,000"} note={upload ? "Upload payroll to calculate" : "5 salary payments"} />}
        {phase === "funding-gap" ? <Stat label="Funding gap" value="₦55,000" note="Needed before approval" /> : phase === "failed" ? <Stat label="Reserved for retry" value="₦145,000" note="1 failed transfer" /> : phase === "processing" || phase === "partial" || phase === "retry-pending" ? <Stat label="Outstanding salaries" value={phase === "processing" ? "₦465,000" : "₦145,000"} note={phase === "processing" ? "Awaiting bank confirmation" : "1 pending transfer"} /> : phase === "paid" ? <Stat label="Outstanding salaries" value="₦0" note="Payroll complete" /> : <Stat label="Reserved for payroll" value={phase === "scheduled" ? "₦465,000" : "₦0"} note={phase === "scheduled" ? "Scheduled for 30 Nov" : "Reserved after approval"} />}
        <Stat label="Funding received" value={phase === "funding-gap" ? "₦500,000" : "₦555,000"} note="1 confirmed top-up" />
        <Stat label="Available balance" value={phase === "funding-gap" ? "₦410,000" : phase === "scheduled" || phase === "partial" || phase === "failed" || phase === "retry-pending" ? "₦0" : "₦465,000"} note="NGN" />
      </div>
      <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
        <div className="flex items-center justify-between px-4 py-3">
          <div>
            <h2 className="font-semibold text-[#162e25]">{upload ? "Withdrawals before payday" : "Salary breakdown"}</h2>
            <p className="text-sm text-[#4e6358]">{upload ? "From Wageet · Upload your payroll file to see the remaining salaries." : `${portal.salarySource === "file" ? "Excel or CSV file" : "Acme payroll API"} · 5 employees matched by payroll ID`}</p>
          </div>
          <Link href="/transactions" className="text-sm font-medium text-[#1a6849]">View withdrawals</Link>
        </div>
        {upload ? (
          <Table headers={["Employee", "Reference", "Date", "Amount", "Status"]} rows={payrollWithdrawals.map((row) => [row.name, row.reference, row.date, naira(row.amount), "Successful"])} />
        ) : (
          <Table
            headers={["Employee", "Take-home pay", "Early withdrawals", "Pay on 30 Nov", "Status"]}
            rows={salaryPeople.map((person) => [`${person.name} · ${person.payrollId}`, naira(person.takeHome), person.withdrawn ? naira(person.withdrawn) : "₦0", naira(person.pay), phase === "paid" ? "Paid" : phase === "scheduled" ? "Scheduled" : "Ready"])}
          />
        )}
      </section>
    </>
  );
}

function History({ cycle }: { cycle: string }) {
  const october = cycle === "October 2026";
  return (
    <>
      <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-[#e7f6ee] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-medium text-[#162e25]">{october ? "October payroll complete" : "September payroll complete"}</p>
          <p className="text-sm text-[#4e6358]">{october ? "Wageet paid ₦530,600 in salaries after ₦24,400 in early withdrawals." : "Wageet paid ₦555,000 in salaries. There were no early withdrawals."}</p>
        </div>
        <Link href={`/transactions/salaries?cycle=${october ? "October" : "September"}`} className="inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white">View salary payments</Link>
      </div>
      <div className="mt-3 grid gap-3 rounded-2xl bg-[#f4f6f3] p-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Payroll cycle" value="Paid" note={october ? "1–31 Oct" : "1–30 Sep"} />
        <Stat label="Withdrawal cutoff" value={october ? "29 Oct · 23:59 WAT" : "28 Sep · 23:59 WAT"} note="" />
        <Stat label="Payday" value={october ? "31 Oct" : "30 Sep"} note="" />
        <Stat label="Take-home pay" value="₦555,000" note="Before withdrawals" />
        <Stat label="Early withdrawals" value={october ? "₦24,400" : "₦0"} note={october ? "2 payouts to 1 employee" : "No withdrawals"} />
        <Stat label="Salaries paid" value={october ? "₦530,600" : "₦555,000"} note="All 5 employees" />
        <Stat label="Outstanding salaries" value="₦0" note="Payroll complete" />
        <Stat label="Completed at" value="09:42 WAT" note={october ? "PAY-OCT-2026" : "PAY-SEP-2026"} />
      </div>
      <section className="mt-4 overflow-hidden rounded-2xl border border-[#e4e4e7]">
        <Table headers={["Employee", "Payment reference", "Amount", "Status"]} rows={(october ? octoberSalaries : septemberSalaries).map((row) => [`${row.name} · ${row.payrollId}`, row.reference, naira(row.amount), "Paid"])} />
      </section>
    </>
  );
}

function CycleStrip({ status }: { status: string }) {
  return (
    <div className="mt-3 grid gap-3 rounded-2xl bg-[#f4f6f3] p-4 sm:grid-cols-4">
      <Stat label="Payroll cycle" value={status} note="November 2026" />
      <Stat label="Earning period" value="1–30 Nov" note="" />
      <Stat label="Withdrawal cutoff" value="28 Nov · 23:59 WAT" note="" />
      <Stat label="Payday" value="30 Nov" note="" />
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div>
      <p className="text-xs text-[#4e6358]">{label}</p>
      <p className="mt-1 text-lg font-semibold text-[#162e25]">{value}</p>
      {note ? <p className="text-xs text-[#4e6358]">{note}</p> : null}
    </div>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="max-w-full overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="bg-[#f3f5f0] text-xs text-[#52655b]">
            {headers.map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.join("-")} className="border-t border-[#eef1ec]">
              {row.map((cell, index) => <td key={cell + index} className="px-4 py-3 text-[#162e25]">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

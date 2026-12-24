"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import { octoberSalaries, payrollWithdrawals, salaryPeople, septemberSalaries, type PayrollPhase } from "@/lib/salary-data";
import { CycleSelect } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";

const cycles = ["November 2026", "October 2026", "September 2026"];

export default function PayrollRunsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading payroll runs…</p>}>
      <PayrollRuns />
    </Suspense>
  );
}

function PayrollRuns() {
  const portal = usePortal();
  const params = useSearchParams();
  const requestedCycle = params.get("cycle") === "October" ? "October 2026" : params.get("cycle") === "September" ? "September 2026" : "November 2026";
  const [cycle, setCycle] = useState(requestedCycle);
  useEffect(() => {
    setCycle(requestedCycle);
  }, [requestedCycle]);
  useEffect(() => {
    const requested = params.get("state");
    const payer = params.get("payer");
    if (!requested && payer !== "wageet") return;
    portal.applyUiReview({
      salaryPayer: payer === "wageet" ? "wageet" : "organisation",
      salaryEnabled: payer === "wageet",
      payrollPhase: (requested as PayrollPhase) || (payer === "wageet" ? "approval" : "ready"),
    });
    // Apply a designed payroll overview state from the query string.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);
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
          {history ? null : (
            <span className="inline-flex h-9 items-center gap-2 rounded-[7px] border border-[#dfe5dd] bg-white px-3 text-sm text-[#162e25]">
              <img src="/icons/payroll/calendar.svg" alt="" className="size-[18px]" />
              {wageetPays && ["processing", "partial", "failed", "retry-pending", "paid"].includes(portal.payrollPhase) ? "As of 30 November 2026" : "As of 29 November 2026"}
            </span>
          )}
          <CycleSelect variant="period" value={cycle} options={cycles} onChange={setCycle} />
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
  const reconciled = phase === "reconciled";
  const banner = reconciled
    ? { title: "November payroll matched", body: "Pay ₦465,000 through your payroll system. This includes ₦385,000 for 4 employees and ₦80,000 for Chidi.", action: "View payroll results", settings: "View payroll settings" }
    : phase === "payroll-check" || phase === "response-delayed" || phase === "delivery-failed"
      ? { title: "Waiting for Acme payroll", body: "Check the original batch before you send anything else.", action: "Check delivery", settings: "View payroll settings" }
      : phase === "awaiting-report" || phase === "report-check" || phase === "difference" || phase === "wrong-report" || phase === "empty-report"
        ? { title: "Confirm the amounts in PaidHR", body: "Upload the updated payroll report to check all 4 employees.", action: "Continue payroll close", settings: "View payroll settings" }
        : pending
          ? { title: "Waiting for bank confirmation", body: "The pending ₦5,000 is excluded until the transfer settles.", action: "Check pending transfer", settings: "Payroll settings" }
          : { title: "November withdrawals are closed", body: "Send the settled amounts for 4 employees to payroll before approving salaries.", action: "Open payroll close", settings: "Payroll settings" };
  const status = reconciled ? "Reconciled" : pending ? "1 pending" : phase === "awaiting-report" || phase === "report-check" || phase === "difference" ? "Awaiting report" : phase === "payroll-check" || phase === "response-delayed" || phase === "delivery-failed" ? "Awaiting response" : "Ready to close";
  return (
    <>
      <Banner title={banner.title} body={banner.body} secondary={{ href: "/settings/payroll/payments", label: banner.settings }} primary={{ href: "/dashboard/payroll-close", label: banner.action }} />
      <CycleStrip status={status} />
      <div className="mt-3 grid gap-3 rounded-xl border border-[#dfe5dd] p-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Early withdrawals" value={pending ? "₦85,000" : "₦90,000"} note={pending ? "Paid to 3 employees" : "Paid to 4 employees"} />
        {reconciled ? <Stat label="Withdrawals requested" value="₦90,000" note="5 requests this cycle" /> : <Stat label="Withdrawals requested" value="₦90,000" note="5 requests this cycle" />}
        {reconciled ? <Stat label="Due on payday" value="₦465,000" note="5 employees" /> : <Stat label="Pending withdrawals" value={pending ? "₦5,000" : "₦0"} note={pending ? "Awaiting bank confirmation" : "No transfers in progress"} />}
        <Stat label="Funding received" value="₦500,000" note="1 confirmed top-up" />
        <Stat label="Available balance" value={pending ? "₦415,000" : "₦410,000"} note="NGN" />
      </div>
      {reconciled ? (
        <SalaryBreakdown source="PaidHR report" status="Matched" />
      ) : (
        <section className="mt-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[#162e25]">Employee withdrawals</h2>
              <p className="text-sm text-[#4e6358]">{pending ? "From Wageet · Only completed transfers count towards deductions." : "From Wageet · Each row is a withdrawal. Payroll combines them by employee."}</p>
            </div>
            {pending ? null : <Link href="/transactions" className={quiet}>View withdrawals</Link>}
          </div>
          <Table
            headers={["Employee", "Reference", "Date", "Amount", "Status"]}
            rows={payrollWithdrawals.map((row) => [row.name, row.reference, row.date, pending && row.reference === "WGT-009269" ? "Pending" : naira(row.amount), pending && row.reference === "WGT-009269" ? "Pending" : "Successful"])}
          />
        </section>
      )}
    </>
  );
}

function WageetRun() {
  const portal = usePortal();
  const phase = portal.payrollPhase;
  const upload = phase === "upload" || phase === "wrong-cycle" || phase === "record-errors" || phase === "empty-file" || phase === "file-check" || phase === "no-employees";
  const ready = phase === "approval" || phase === "ready" || phase === "review-changes";
  const tracking = ["processing", "partial", "failed", "retry-pending", "paid"].includes(phase);
  const banner = phase === "awaiting-approval"
    ? { title: "Waiting for payroll approval", body: "Only the assigned approver can schedule November payments. You can still review the amounts.", action: "View payroll", secondary: portal.approver }
    : phase === "funding-gap"
      ? { title: "Top up before approving salaries", body: "Add ₦55,000 to cover all 5 payments. You’ll return to payroll before anything is scheduled.", action: "Add ₦55,000", secondary: "Review payroll" }
      : phase === "scheduled"
        ? { title: "Salary payments scheduled", body: "₦465,000 is reserved for 5 employees. No further approval is needed unless the payroll changes.", action: "View scheduled payroll", secondary: "Check payment status" }
        : phase === "processing"
          ? { title: "Salary payments are processing", body: "The bank is processing 5 salary payments.", action: "Track payments", secondary: "5 transfers processing" }
          : phase === "partial"
            ? { title: "One transfer is pending", body: "Check Femi Balogun’s transfer before taking further action.", action: "Track payments", secondary: "1 transfer pending" }
            : phase === "failed"
              ? { title: "One payment needs attention", body: "The bank confirmed that Femi Balogun’s transfer failed. Retry only this payment.", action: "Review failed payment", secondary: "1 transfer failed" }
              : phase === "retry-pending"
                ? { title: "Retry in progress", body: "The other four employees have already been paid.", action: "Track payments", secondary: "1 transfer pending" }
                : phase === "paid"
                  ? { title: "November payroll complete", body: "Wageet paid ₦465,000 in salaries after ₦90,000 in early withdrawals.", action: "View salary payments", secondary: "" }
                  : upload
                    ? { title: "November salary file needed", body: "Upload take-home pay before early withdrawals. Wageet will calculate the amount to pay each employee.", action: "Upload payroll", secondary: "Payroll settings" }
                    : { title: "November payroll is ready", body: "Take-home pay is ₦555,000. After ₦90,000 in early withdrawals, ₦465,000 remains to pay on 30 November.", action: "Review payroll", secondary: "Payroll settings" };
  const salaryHref = phase === "paid" ? "/transactions/salaries" : "/transactions/salaries?view=tracking";
  const href = phase === "funding-gap" ? "/dashboard/add-funds" : phase === "scheduled" ? "/dashboard/payroll-close" : tracking ? salaryHref : "/dashboard/payroll-close";
  const secondaryHref = phase === "funding-gap" ? "/dashboard/payroll-close" : tracking ? salaryHref : "/settings/payroll/payments";
  const status = upload ? "Awaiting file" : ready ? "Ready for approval" : phase === "awaiting-approval" ? "Awaiting approval" : phase === "funding-gap" ? "Funding needed" : phase === "paid" ? "Paid" : phase === "failed" ? "1 failed" : phase === "partial" ? "Partially paid" : phase === "retry-pending" ? "Retry pending" : phase === "processing" ? "Processing" : phase === "scheduled" ? "Scheduled" : "Ready for approval";
  const paidOut = phase === "paid" ? "₦465,000" : phase === "partial" || phase === "failed" || phase === "retry-pending" ? "₦320,000" : "₦0";
  return (
    <>
      <Banner
        title={banner.title}
        body={banner.body}
        secondary={banner.secondary ? { href: secondaryHref, label: banner.secondary } : undefined}
        note={tracking && phase !== "paid" ? banner.secondary : undefined}
        primary={{ href, label: banner.action }}
        success={phase === "paid"}
      />
      <CycleStrip status={status} />
      <div className="mt-3 grid gap-3 rounded-xl border border-[#dfe5dd] p-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Early withdrawals" value="₦90,000" note="Paid to 4 employees" />
        {tracking ? <Stat label="Salaries paid" value={paidOut} note={phase === "paid" ? "All 5 employees" : phase === "processing" ? "0 of 5 employees" : "4 of 5 employees"} /> : <Stat label="Due on payday" value={upload ? "—" : "₦465,000"} note={upload ? "Upload payroll to calculate" : "5 salary payments"} />}
        {phase === "funding-gap" ? <Stat label="Funding gap" value="₦55,000" note="Needed before approval" /> : phase === "failed" ? <Stat label="Reserved for retry" value="₦145,000" note="1 failed transfer" /> : tracking && phase !== "paid" ? <Stat label="Outstanding salaries" value={phase === "processing" ? "₦465,000" : "₦145,000"} note={phase === "processing" ? "Awaiting bank confirmation" : "1 pending transfer"} warn /> : phase === "paid" ? <Stat label="Outstanding salaries" value="₦0" note="Payroll complete" /> : <Stat label="Reserved for payroll" value={phase === "scheduled" ? "₦465,000" : "₦0"} note={phase === "scheduled" ? "Scheduled for 30 Nov" : "Reserved after approval"} />}
        <Stat label="Funding received" value={phase === "funding-gap" ? "₦500,000" : "₦555,000"} note="1 confirmed top-up" />
        <Stat label="Available balance" value={phase === "funding-gap" ? "₦410,000" : phase === "scheduled" || phase === "partial" || phase === "failed" || phase === "retry-pending" ? "₦0" : "₦465,000"} note="NGN" />
      </div>
      {tracking ? (
        <PaymentTable phase={phase} />
      ) : upload ? (
        <section className="mt-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-[#162e25]">Withdrawals before payday</h2>
              <p className="text-sm text-[#4e6358]">From Wageet · Upload your payroll file to see the remaining salaries.</p>
            </div>
            <Link href="/transactions" className={quiet}>View withdrawals</Link>
          </div>
          <Table headers={["Employee", "Reference", "Date", "Amount", "Status"]} rows={payrollWithdrawals.map((row) => [row.name, row.reference, row.date, naira(row.amount), "Successful"])} />
        </section>
      ) : (
        <SalaryBreakdown source={portal.salarySource === "file" ? "Excel or CSV file" : "Acme payroll API"} status={phase === "scheduled" ? "Scheduled" : phase === "awaiting-approval" || phase === "funding-gap" ? "Pending" : "Ready"} />
      )}
    </>
  );
}

function History({ cycle }: { cycle: string }) {
  const october = cycle === "October 2026";
  const rows = october ? octoberSalaries : septemberSalaries;
  return (
    <>
      <Banner
        title={october ? "October payroll complete" : "September payroll complete"}
        body={october ? "Wageet paid ₦530,600 in salaries after ₦24,400 in early withdrawals." : "Wageet paid ₦555,000 in salaries. There were no early withdrawals."}
        primary={{ href: `/transactions/salaries?cycle=${october ? "October" : "September"}`, label: "View salary payments" }}
        success
      />
      <CycleStrip status="Paid" earning={october ? "1–31 Oct" : "1–30 Sep"} cutoff={october ? "29 Oct · 23:59 WAT" : "28 Sep · 23:59 WAT"} payday={october ? "31 Oct" : "30 Sep"} />
      <div className="mt-3 grid gap-3 rounded-xl border border-[#dfe5dd] p-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Take-home pay" value="₦555,000" note="Before withdrawals" />
        <Stat label="Early withdrawals" value={october ? "₦24,400" : "₦0"} note={october ? "2 payouts to 1 employee" : "No withdrawals"} />
        <Stat label="Salaries paid" value={october ? "₦530,600" : "₦555,000"} note="All 5 employees" />
        <Stat label="Outstanding salaries" value="₦0" note="Payroll complete" />
        <Stat label="Completed at" value="09:42" note="WAT" />
      </div>
      <section className="mt-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-[#162e25]">Salary payments</h2>
          <p className="text-sm text-[#4e6358]">{october ? "PAY-OCT-2026" : "PAY-SEP-2026"}</p>
        </div>
        <Table
          headers={["Employee", "Payment reference", "Payday", "Amount", "Status"]}
          rows={rows.map((row) => [row.name, row.reference, october ? "31 Oct 2026" : "30 Sep 2026", naira(row.amount), "Paid"])}
        />
      </section>
    </>
  );
}

function PaymentTable({ phase }: { phase: string }) {
  return (
    <section className="mt-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-[#162e25]">Salary payments</h2>
        <p className="text-sm text-[#4e6358]">PAY-NOV-2026</p>
      </div>
      <Table
        headers={["Employee", "Payment reference", "Payday", "Amount", "Status"]}
        rows={salaryPeople.map((person) => [
          person.name,
          person.reference,
          "30 Nov 2026",
          naira(person.pay),
          phase === "paid" ? "Paid" : (phase === "partial" || phase === "retry-pending") && person.name === "Femi Balogun" ? "Pending" : phase === "failed" && person.name === "Femi Balogun" ? "Failed" : phase === "processing" ? "Processing" : "Paid",
        ])}
      />
    </section>
  );
}

function SalaryBreakdown({ source, status }: { source: string; status: string }) {
  return (
    <section className="mt-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-semibold text-[#162e25]">Salary breakdown</h2>
          <p className="text-sm text-[#4e6358]">{source} · 5 employees matched by payroll ID</p>
        </div>
        <Link href="/transactions" className={quiet}>View withdrawals</Link>
      </div>
      <Table
        headers={["Employee", "Take-home pay", "Early withdrawals", "Pay on 30 Nov", "Status"]}
        rows={salaryPeople.map((person) => [person.name, naira(person.takeHome), person.withdrawn ? naira(person.withdrawn) : "₦0", naira(person.pay), status])}
        notes={salaryPeople.map((person) => person.payrollId)}
      />
    </section>
  );
}

function Banner({
  title,
  body,
  primary,
  secondary,
  note,
  success,
}: {
  title: string;
  body: string;
  primary: { href: string; label: string };
  secondary?: { href: string; label: string };
  note?: string;
  success?: boolean;
}) {
  return (
    <div className={`mt-4 flex flex-col gap-3 rounded-[10px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${success ? "bg-[#e1f4ef]" : "bg-[#eef5fb]"}`}>
      <div className="flex min-w-0 items-start gap-3">
        <img src={success ? "/icons/help/check.svg" : "/icons/records/info-blue.svg"} alt="" className="mt-0.5 size-4 shrink-0" />
        <div>
          <p className={`font-medium ${success ? "text-[#1a6849]" : "text-[#162e25]"}`}>{title}</p>
          <p className="text-sm text-[#4e6358]">{body}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {note ? (
          <p className="inline-flex items-center gap-1.5 text-sm text-[#4e6358]">
            <img src="/icons/records/info-blue.svg" alt="" className="size-4" />
            {note}
          </p>
        ) : secondary ? <Link href={secondary.href} className={quiet}>{secondary.label}</Link> : null}
        <Link href={primary.href} className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white">{primary.label}</Link>
      </div>
    </div>
  );
}

function CycleStrip({ status, earning = "1–30 Nov", cutoff = "28 Nov · 23:59 WAT", payday = "30 Nov" }: { status: string; earning?: string; cutoff?: string; payday?: string }) {
  return (
    <div className="mt-3 grid gap-3 rounded-xl bg-[#f3f5f0] p-4 sm:grid-cols-4">
      <div>
        <p className="text-xs text-[#4e6358]">Payroll cycle</p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-lg font-semibold text-[#162e25]">
          <span className={`size-[5px] rounded-full ${status === "Processing" || status === "Scheduled" ? "bg-[#3b6ea5]" : status === "1 failed" || status === "Funding needed" || status === "1 pending" ? "bg-[#c2410c]" : "bg-[#1a6849]"}`} />
          {status}
        </p>
      </div>
      <Stat label="Earning period" value={earning} note="" />
      <Stat label="Withdrawal cutoff" value={cutoff} note="" />
      <Stat label="Payday" value={payday} note="" />
    </div>
  );
}

function Stat({ label, value, note, warn }: { label: string; value: string; note: string; warn?: boolean }) {
  return (
    <div>
      <p className="text-xs text-[#4e6358]">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${warn ? "text-[#c2410c]" : "text-[#162e25]"}`}>{value}</p>
      {note ? <p className="text-xs text-[#4e6358]">{note}</p> : null}
    </div>
  );
}

function Table({ headers, rows, notes }: { headers: string[]; rows: string[][]; notes?: string[] }) {
  return (
    <div className="mt-3 max-w-full overflow-x-auto rounded-[11px] border border-[#dfe5dd]">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="bg-[#f6f6f6] text-xs text-[#4e6358]">
            {headers.map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row.join("-")} className="border-t border-[#dfe5dd]">
              {row.map((cell, index) => (
                <td key={cell + index} className="px-4 py-4 text-[#162e25]">
                  {index === 0 && notes ? (
                    <>
                      <span className="font-medium">{cell}</span>
                      <span className="mt-0.5 block text-xs text-[#4e6358]">{notes[rowIndex]}</span>
                    </>
                  ) : index === row.length - 1 ? <Pill value={cell} /> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Pill({ value }: { value: string }) {
  const warn = value === "Pending" || value === "Failed";
  const info = value === "Processing" || value === "Scheduled";
  return (
    <span className={`inline-flex h-[22px] items-center gap-1.5 rounded px-2 text-[11px] font-medium ${warn ? "bg-[#fff4e8] text-[#9a6700]" : info ? "bg-[#eef5fb] text-[#3b6ea5]" : "bg-[#e1f4ef] text-[#1a6849]"}`}>
      <span className={`size-[5px] rounded-full ${warn ? "bg-[#c2410c]" : info ? "bg-[#3b6ea5]" : "bg-[#1a6849]"}`} />
      {value}
    </span>
  );
}

const quiet = "inline-flex h-9 items-center rounded-lg border border-[#dfe5df] bg-white px-3 text-sm font-medium text-[#162e25]";

"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/portal/icons";
import { SupportLine } from "@/components/portal/setup-ui";
import { setupProgress, usePortal } from "@/components/portal/store";
import { cn } from "cn";

type SectionId = "organisation" | "employees" | "earnings";

export default function GetStartedPage() {
  const portal = usePortal();
  const progress = setupProgress(portal);
  const [open, setOpen] = useState<SectionId | null>("organisation");
  const [source, setSource] = useState(portal.salarySource);
  const [finalAmounts, setFinalAmounts] = useState(portal.salaryFinal);
  const organisationDone = [progress.details, progress.payroll, progress.policy].filter(Boolean).length;
  const employeeDone = [progress.invited, progress.banks].filter(Boolean).length;
  const earningsDone = [progress.records, progress.funded].filter(Boolean).length;
  const ready = organisationDone === 3 && employeeDone === 2 && earningsDone === 2;
  const payrollBody = progress.payroll ? `${portal.payroll.frequency} payroll schedule saved.` : "Set how often employees are paid and their next payday.";

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col items-center px-4 py-10">
      <div className="text-center">
        <h1 className="text-[30px] font-semibold tracking-[-0.4px] text-[#162e25]">{ready ? "Your workplace is ready" : "Let’s get your workplace ready"}</h1>
        <p className="mt-2 text-sm text-[#526459]">
          {ready ? "You’ve completed all the steps to set up earned wage access for your team." : "Complete these steps to give your employees access to their earned pay."}
        </p>
      </div>

      <div className="mt-6 flex w-full flex-col gap-4">
        <Section
          title="Organization Setup"
          count={`${organisationDone} of 3 done`}
          done={organisationDone}
          total={3}
          expanded={open === "organisation"}
          onToggle={() => setOpen(open === "organisation" ? null : "organisation")}
        >
          <Step title="Organization Details" body="Add your company’s name, location and contact details." href="/get-started/organisation" action={progress.details ? "Edit Details" : "Set Details"} done={progress.details} />
          <Step title="Payroll Cycle" body={payrollBody} href="/get-started/payroll" action={progress.payroll ? "Edit Payroll Cycle" : "Set Payroll Cycle"} done={progress.payroll} />
          <Step title="Set Your Access Policy" body="Set eligibility and withdrawal limits for your employees." href="/access-policy/edit?from=setup" action={progress.policy ? "Edit policy" : "Set policy"} done={progress.policy} />
        </Section>

        <Section
          title="Employees Setup"
          count={`${employeeDone} of 2 done`}
          done={employeeDone}
          total={2}
          expanded={open === "employees"}
          onToggle={() => setOpen(open === "employees" ? null : "employees")}
        >
          <Step title="Add Employees" body="Add employee details and send their invitations." href={progress.invited ? "/get-started/employees/results" : "/get-started/employees"} action={progress.invited ? "Manage Invitation" : "Add Employees"} done={progress.invited} />
          <Step title="Complete Bank Details" body="Add and verify bank details for employees who still need them." href="/get-started/banks" action="Complete details" done={progress.banks} />
        </Section>

        <Section
          title="Earnings & Funding Setup"
          count={`${earningsDone} of 2 done`}
          done={earningsDone}
          total={2}
          expanded={open === "earnings"}
          onToggle={() => setOpen(open === "earnings" ? null : "earnings")}
        >
          <Step title="Submit Work Records" body="Submit work records to confirm employee earnings." href={progress.records ? "/work-records" : "/get-started/records"} action={progress.records ? "View Records" : "Add Records"} done={progress.records} />
          <Step
            title="Prepare Funding"
            body={progress.funded ? "Your bank confirmed the first deposit to your Wageet balance." : "Make funds available for eligible employee withdrawals."}
            href="/get-started/funding"
            action={portal.fundingPhase === "confirming" ? "View transfer" : "Add Funds"}
            done={progress.funded}
            hideAction={progress.funded}
          />
        </Section>

        <section className="w-full rounded-2xl border border-[#e4e4e7] bg-white p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#162e25]">Salary Payments</p>
              <p className="mt-1 text-sm text-[#526459]">
                {portal.salaryEnabled ? "Wageet pays approved salaries on payday." : portal.salarySetupStarted ? "Wageet pays the remaining balance on payday." : "Pay salaries yourself. You can switch to Wageet in Payroll schedule."}
              </p>
            </div>
            <span className={`rounded-full px-2 py-1 text-xs font-medium ${portal.salaryEnabled ? "bg-[#e7f6ee] text-[#17803d]" : "bg-[#f4f5ef] text-[#526459]"}`}>
              {portal.salaryEnabled ? "Enabled" : portal.salarySetupStarted ? "In progress" : "Skipped"}
            </span>
          </div>
          {portal.salaryEnabled ? (
            <Link href="/settings/payroll/payments" className="mt-3 inline-flex h-9 items-center rounded-lg border border-[#dce4de] px-3 text-sm font-medium text-[#162e25]">View settings</Link>
          ) : portal.salarySetupStarted ? (
            <div className="mt-3">
              <div className="flex justify-end">
                <button type="button" className="text-sm font-medium text-[#162e25]" onClick={() => portal.skipSalarySetup()}>Skip for now</button>
              </div>
              <div className="mt-3 rounded-xl bg-[#f7f8f4] p-4">
                <p className="text-sm font-medium text-[#162e25]">Where will take-home pay come from?</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <Choice selected={source === "api"} title="Acme payroll API" onClick={() => setSource("api")} />
                  <Choice selected={source === "file"} title="Upload Excel or CSV" onClick={() => setSource("file")} />
                </div>
                <p className="mt-2 text-sm text-[#4e6358]">{source === "file" ? "Upload one file per cycle using employee IDs and pay after tax and pension." : "Wageet imports pay after tax and pension from your connected payroll."}</p>
                <label className="mt-3 flex items-start gap-2 text-sm text-[#162e25]">
                  <input type="checkbox" className="mt-1 size-4 accent-[#216746]" checked={finalAmounts} onChange={(event) => setFinalAmounts(event.target.checked)} />
                  <span>
                    <span className="font-medium">My payroll already deducts Wageet withdrawals</span>
                    <span className="mt-1 block text-[#4e6358]">{finalAmounts ? "Wageet pays the supplied amounts without deducting withdrawals again." : "Wageet subtracts only withdrawals employees have received."}</span>
                  </span>
                </label>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-[#4e6358]">Sole payroll approver</span>
                  <span className="font-medium text-[#162e25]">{portal.approver} · {portal.approver === "Shai Hulud" ? "Workspace owner" : "Finance admin"}</span>
                </div>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="rounded-lg bg-[#fff4e8] px-3 py-2 text-sm text-[#9a6700]">Only Wageet should send these salaries.</p>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="inline-flex h-9 items-center rounded-lg border border-[#dce4de] bg-white px-3 text-sm font-medium" onClick={() => portal.startSalarySetup()}>Finish later</button>
                    <button type="button" className="inline-flex h-9 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => portal.saveSalarySetup({ source, finalAmounts })}>Enable salary payments</button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <button type="button" className="mt-3 inline-flex h-9 items-center rounded-lg border border-[#dce4de] px-3 text-sm font-medium text-[#162e25]" onClick={() => { portal.setSalaryPayer("wageet"); portal.startSalarySetup(); }}>Set up payments</button>
          )}
        </section>
      </div>
      <SupportLine />
    </div>
  );
}

function Section({
  title,
  count,
  done,
  total,
  expanded,
  onToggle,
  children,
}: {
  title: string;
  count: string;
  done: number;
  total: number;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="w-full rounded-2xl border border-[#dce4de] bg-white">
      <button type="button" className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left sm:px-5" onClick={onToggle} aria-expanded={expanded}>
        <span className="min-w-0 truncate text-sm font-medium text-[#162e25]">{title}</span>
        <span className="flex shrink-0 items-center gap-2 text-xs font-medium text-[#162e25]">
          <span className="h-[3px] w-[60px] overflow-hidden rounded-full bg-[#e7e9e9]">
            <span className="block h-full bg-[#153a2b]" style={{ width: `${(done / total) * 100}%` }} />
          </span>
          {count}
          <Icon name={expanded ? "chevron-up" : "chevron-down"} className="size-4" />
        </span>
      </button>
      {expanded ? <div className="border-t border-[#dce4de] px-5 py-2">{children}</div> : null}
    </section>
  );
}

function Choice({ selected, title, onClick }: { selected: boolean; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm ${selected ? "border-[#216746] bg-[#f4faf6] font-medium text-[#162e25]" : "border-[#e4e4e7] bg-white text-[#4e6358]"}`}>
      <span className={`size-3.5 shrink-0 rounded-full border ${selected ? "border-[#216746] bg-[#216746]" : "border-[#c5cdc8]"}`} />
      {title}
    </button>
  );
}

function Step({
  title,
  body,
  href,
  action,
  done,
  hideAction,
}: {
  title: string;
  body: string;
  href: string;
  action: string;
  done: boolean;
  hideAction?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-[#e7e9e9] py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border", done ? "border-[#17803d] bg-[#e7f6ee] text-[#17803d]" : "border-[#c5cdc8]")}>
          {done ? <span className="text-[10px] leading-none">✓</span> : null}
        </span>
        <div>
          <p className="text-sm font-medium text-[#162e25]">{title}</p>
          <p className="text-sm text-[#526459]">{body}</p>
        </div>
      </div>
      {hideAction ? null : (
        <Link href={href} className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#153a2b] px-4 text-sm font-medium text-white sm:w-[164px]">
          {action}
        </Link>
      )}
    </div>
  );
}

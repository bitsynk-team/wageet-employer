"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { SupportLine } from "@/components/portal/setup-ui";
import { setupProgress, usePortal } from "@/components/portal/store";
import { cn } from "cn";

type SectionId = "organisation" | "employees" | "earnings";

export default function GetStartedPage() {
  return (
    <Suspense>
      <GetStartedScreen />
    </Suspense>
  );
}

function GetStartedScreen() {
  const params = useSearchParams();
  return <GetStartedView key={params.toString()} />;
}

function GetStartedView() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const progress = setupProgress(portal);
  const sectionParam = params.get("section");
  const salaryParam = params.get("salary");
  const initialOpen: SectionId | null =
    sectionParam === "employees" || sectionParam === "earnings" || sectionParam === "organisation"
      ? sectionParam
      : progress.details && progress.payroll && progress.policy && !(progress.invited && progress.banks)
        ? "employees"
        : progress.invited && progress.banks
          ? "earnings"
          : "organisation";
  const [open, setOpen] = useState<SectionId | null>(initialOpen);
  const [source, setSource] = useState(salaryParam === "file" ? "file" : portal.salarySource);
  const [finalAmounts, setFinalAmounts] = useState(portal.salaryFinal);
  const salaryStarted = portal.salarySetupStarted || salaryParam === "resume" || salaryParam === "form" || salaryParam === "file";
  const salaryForm = (salaryParam === "form" || salaryParam === "file") && !portal.salaryEnabled;
  const organisationDone = [progress.details, progress.payroll, progress.policy].filter(Boolean).length;
  const employeeDone = [progress.invited, progress.banks].filter(Boolean).length;
  const earningsDone = [progress.records, progress.funded].filter(Boolean).length;
  const ready = organisationDone === 3 && employeeDone === 2 && earningsDone === 2;
  const payrollBody = progress.payroll ? `${portal.payroll.frequency} payroll schedule saved.` : "Set how often employees are paid and their next payday.";

  function toggle(next: SectionId) {
    const value = open === next ? null : next;
    setOpen(value);
    const query = new URLSearchParams(params.toString());
    if (value && value !== "organisation") query.set("section", value);
    else query.delete("section");
    const search = query.toString();
    router.replace(search ? `/get-started?${search}` : "/get-started");
  }

  const salaryStatus = portal.salaryEnabled ? "enabled" : salaryStarted ? "progress" : portal.salarySkipped || salaryParam === "skipped" ? "skipped" : "optional";

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col items-center px-4 py-10">
      <div className="text-center">
        <h1 className="text-[30px] font-semibold tracking-[-0.4px] text-[#0f2a1f]">{ready ? "Your workplace is ready" : "Let’s get your workplace ready"}</h1>
        <p className="mt-2 text-sm text-[#526459]">
          {ready ? "You’ve completed all the steps to set up earned wage access for your team." : "Complete these steps to give your employees access to their earned pay."}
        </p>
      </div>

      <div className="mt-6 flex w-full flex-col gap-2.5">
        <Section
          title="Organization Setup"
          count={`${organisationDone} of 3 done`}
          done={organisationDone}
          total={3}
          expanded={open === "organisation"}
          onToggle={() => toggle("organisation")}
        >
          <Step title="Organization Details" body="Add your company’s name, location and contact details." href="/get-started/organisation" action={progress.details ? "Edit Details" : "Set Details"} done={progress.details} />
          <Step title="Payroll Cycle" body={payrollBody} href="/get-started/payroll" action={progress.payroll ? "Edit Payroll Cycle" : "Set Payroll Cycle"} done={progress.payroll} />
          <Step title="Set Your Access Policy" body="Set eligibility and withdrawal limits for your employees." href="/access-policy/edit?from=setup" action={progress.policy ? "View policy" : "Set policy"} done={progress.policy} />
        </Section>

        <Section
          title="Employees Setup"
          count={`${employeeDone} of 2 done`}
          done={employeeDone}
          total={2}
          expanded={open === "employees"}
          onToggle={() => toggle("employees")}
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
          onToggle={() => toggle("earnings")}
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
          <SalaryRow
            status={salaryStatus}
            formOpen={salaryForm && open === "earnings"}
            source={source}
            finalAmounts={finalAmounts}
            approver={portal.approver}
            onSource={setSource}
            onFinal={setFinalAmounts}
            onSkip={() => {
              portal.skipSalarySetup();
              router.replace("/get-started?section=earnings&salary=skipped");
            }}
            onStart={() => {
              portal.setSalaryPayer("wageet");
              portal.startSalarySetup();
              router.replace(`/get-started?section=earnings&salary=${source === "file" ? "file" : "form"}`);
            }}
            onFinishLater={() => {
              portal.startSalarySetup();
              router.replace("/get-started?section=earnings&salary=resume");
            }}
            onEnable={() => portal.saveSalarySetup({ source, finalAmounts })}
          />
        </Section>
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
  const fill = done === 0 ? 2 : Math.max(2, Math.round((done / total) * 60));
  return (
    <section className="w-full overflow-hidden rounded-[10px] border border-[#dce4de] bg-white">
      <button type="button" className="flex w-full items-center justify-between gap-3 px-6 py-[21px] text-left" onClick={onToggle} aria-expanded={expanded}>
        <span className="min-w-0 truncate text-sm font-medium text-[#0f2a1f]">{title}</span>
        <span className="flex shrink-0 items-center gap-2.5 text-xs font-medium text-[#0f2a1f]">
          <span className="h-[3px] w-[60px] overflow-hidden rounded-[2px] bg-[#eaf0ec]">
            <span className="block h-full rounded-[2px] bg-[#0f2a1f]" style={{ width: `${fill}px` }} />
          </span>
          {count}
          <img src="/icons/setup/accordion.svg" alt="" className={cn("size-4", expanded && "rotate-180")} />
        </span>
      </button>
      {expanded ? <div className="border-t border-[#dce4de] px-6 pb-2">{children}</div> : null}
    </section>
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
    <div className="flex flex-col gap-3 border-b border-[#cbd8ce] py-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <img src={done ? "/icons/setup/tick-done.svg" : "/icons/setup/tick-empty.svg"} alt="" className="size-6 shrink-0" />
        <div>
          <p className="text-sm font-medium leading-[18px] text-[#0f2a1f]">{title}</p>
          <p className="mt-1 text-sm text-[#526459]">{body}</p>
        </div>
      </div>
      {hideAction ? null : (
        <Link
          href={href}
          className={cn(
            "inline-flex h-10 w-full items-center justify-center rounded-md px-5 text-xs sm:w-[164px]",
            done ? "border border-[#dce4de] bg-[#f8f8f8] font-medium text-[#0f2a1f]" : "bg-[#0f2a1f] font-bold text-[#fffff4]",
          )}
        >
          {action}
        </Link>
      )}
    </div>
  );
}

function SalaryRow({
  status,
  formOpen,
  source,
  finalAmounts,
  approver,
  onSource,
  onFinal,
  onSkip,
  onStart,
  onFinishLater,
  onEnable,
}: {
  status: "optional" | "skipped" | "progress" | "enabled";
  formOpen: boolean;
  source: "api" | "file";
  finalAmounts: boolean;
  approver: string;
  onSource: (value: "api" | "file") => void;
  onFinal: (value: boolean) => void;
  onSkip: () => void;
  onStart: () => void;
  onFinishLater: () => void;
  onEnable: () => void;
}) {
  const copy = useMemo(() => {
    if (status === "enabled") return "Wageet pays approved salaries on payday.";
    if (status === "progress") return "Continue setting up salary payments or finish later.";
    if (status === "skipped") return "Pay salaries yourself. You can switch to Wageet in Payroll schedule.";
    return "Let Wageet pay the balance after early withdrawals.";
  }, [status]);
  const pill =
    status === "enabled"
      ? "bg-[#e7f6ee] text-[#17803d]"
      : status === "progress"
        ? "bg-[#eaf2f9] text-[#245c85]"
        : "bg-[#f4f5ef] text-[#526459]";
  const pillLabel = status === "enabled" ? "Enabled" : status === "progress" ? "In progress" : status === "skipped" ? "Skipped" : "Optional";

  return (
    <div className="border-t border-[#cbd8ce] py-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <img src={status === "enabled" ? "/icons/setup/tick-done.svg" : "/icons/setup/info.svg"} alt="" className="size-6 shrink-0" />
          <div>
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium leading-[18px] text-[#0f2a1f]">
              Salary Payments
              <span className={cn("inline-flex h-[22px] items-center gap-1 rounded px-2 text-[11px] font-medium", pill)}>
                <span className="size-[5px] rounded-full bg-current" />
                {pillLabel}
              </span>
            </p>
            <p className="mt-1 text-sm text-[#526459]">{copy}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          {status === "optional" || status === "progress" ? (
            <button type="button" className="text-sm font-medium text-[#0f2a1f]" onClick={onSkip}>Skip for now</button>
          ) : null}
          {status === "enabled" ? (
            <Link href="/settings/payroll/payments" className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#dce4de] bg-[#f8f8f8] px-5 text-xs font-medium text-[#0f2a1f] sm:w-[164px]">View settings</Link>
          ) : status === "progress" && !formOpen ? (
            <button type="button" className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#dce4de] bg-[#f8f8f8] px-5 text-xs font-medium text-[#0f2a1f] sm:w-[164px]" onClick={onStart}>Resume setup</button>
          ) : status !== "progress" ? (
            <button type="button" className="inline-flex h-10 w-full items-center justify-center rounded-md border border-[#dce4de] bg-[#f8f8f8] px-5 text-xs font-medium text-[#0f2a1f] sm:w-[164px]" onClick={onStart}>Set up payments</button>
          ) : null}
        </div>
      </div>
      {formOpen && status === "progress" ? (
        <div className="mt-4 rounded-xl bg-[#f7f8f4] p-4">
          <p className="text-sm font-medium text-[#0f2a1f]">Where will take-home pay come from?</p>
          <div className="mt-3 flex flex-wrap gap-8">
            <Choice selected={source === "api"} title="Acme payroll API" onClick={() => onSource("api")} />
            <Choice selected={source === "file"} title="Upload Excel or CSV" onClick={() => onSource("file")} />
          </div>
          <p className="mt-2 text-sm text-[#526459]">{source === "file" ? "Upload one file per cycle using employee IDs and pay after tax and pension." : "Wageet imports pay after tax and pension from your connected payroll."}</p>
          <label className="mt-3 flex items-start gap-2 text-sm text-[#0f2a1f]">
            <input type="checkbox" className="mt-1 size-4 accent-[#0f2a1f]" checked={finalAmounts} onChange={(event) => onFinal(event.target.checked)} />
            <span>
              <span className="font-medium">My payroll already deducts Wageet withdrawals</span>
              <span className="mt-1 flex items-start gap-1.5 text-[#526459]">
                <img src="/icons/setup/info.svg" alt="" className="mt-0.5 size-3.5" />
                {finalAmounts ? "Wageet pays the supplied amounts without deducting withdrawals again." : "Wageet subtracts only withdrawals employees have received."}
              </span>
            </span>
          </label>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-[#526459]">Sole payroll approver</span>
            <span className="font-medium text-[#0f2a1f]">{approver} · {approver === "Shai Hulud" ? "Workspace owner" : "Finance admin"}</span>
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="rounded-lg bg-[#fff4e8] px-3 py-2 text-sm text-[#9a6700]">Only Wageet should send these salaries.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="inline-flex h-9 items-center rounded-lg border border-[#dce4de] bg-white px-3 text-sm font-medium" onClick={onFinishLater}>Finish later</button>
              <button type="button" className="inline-flex h-9 items-center rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={onEnable}>Enable salary payments</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Choice({ selected, title, onClick }: { selected: boolean; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-2 text-sm text-[#0f2a1f]">
      <span className={cn("inline-flex size-4 items-center justify-center rounded-full border", selected ? "border-[#0f2a1f]" : "border-[#c5cdc8]")}>
        {selected ? <span className="size-2 rounded-full bg-[#0f2a1f]" /> : null}
      </span>
      {title}
    </button>
  );
}

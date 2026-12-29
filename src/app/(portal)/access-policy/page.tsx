"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { naira } from "@/lib/mock-data";
import type { Policy } from "@/lib/types";
import { PolicyDialog, PolicyIcon, policyDangerButton, policyPrimaryButton, policyQuietButton } from "@/components/portal/policy-ui";
import { usePortal } from "@/components/portal/store";

export default function AccessPolicyPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#53675e]">Loading policy…</p>}>
      <PolicyView />
    </Suspense>
  );
}

function PolicyView() {
  const params = useSearchParams();
  return <PolicyScreen key={params.toString()} />;
}

function PolicyScreen() {
  const portal = usePortal();
  const params = useSearchParams();
  const view = params.get("view");
  const firstOnly = view === "scheduled" && (params.get("first") === "1" || (!portal.hasCurrentPolicy && Boolean(portal.scheduledPolicy)));
  const empty = view === "empty" || (!portal.hasCurrentPolicy && !portal.scheduledPolicy);
  const [tab, setTab] = useState<"current" | "scheduled">(view === "scheduled" || firstOnly ? "scheduled" : "current");
  const [cancelOpen, setCancelOpen] = useState(params.get("cancel") === "1");

  const scheduled = portal.scheduledPolicy;
  const viewing = tab === "scheduled" && scheduled ? scheduled : portal.policy;
  const rules = ruleRows(viewing);

  if (empty) {
    return (
      <div className="px-4 py-5 sm:px-6">
        <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">Access policy</h1>
        <p className="mt-1 text-sm text-[#53675e]">{`Set the rules for earned wage access at ${portal.workspaceName}.`}</p>
        <div className="mt-5 flex min-h-[280px] flex-col items-center justify-center rounded-[10px] border border-[#dfe5df] bg-white px-6 py-12 text-center">
          <span className="inline-flex size-12 items-center justify-center rounded-[10px] bg-[#e9f3ed]">
            <PolicyIcon name="shield" className="size-6" />
          </span>
          <h2 className="mt-4 text-[18px] font-semibold text-[#112c23]">No access policy yet</h2>
          <p className="mt-2 max-w-md text-sm text-[#53675e]">Create a policy to set how much employees can withdraw from confirmed earnings and when they become eligible.</p>
          <Link href="/access-policy/edit?create=1" className={`${policyPrimaryButton} mt-5`}>
            Create access policy
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">Access policy</h1>
          <p className="mt-1 text-sm text-[#53675e]">
            {tab === "scheduled"
              ? "Review the policy that will take effect at the start of the next payroll cycle."
              : "Review the withdrawal rules that apply to employees in this workspace."}
          </p>
        </div>
        <Link href={tab === "scheduled" ? "/access-policy/edit?schedule=1" : "/access-policy/edit"} className={policyPrimaryButton}>
          {tab === "scheduled" ? "Edit scheduled policy" : "Edit policy"}
        </Link>
      </div>

      <div className="mt-5 flex gap-6 border-b border-[#dfe5df]">
        {portal.hasCurrentPolicy && params.get("first") !== "1" ? (
          <button type="button" onClick={() => setTab("current")} className={`-mb-px border-b-2 pb-3 text-sm ${tab === "current" ? "border-[#216746] font-medium text-[#112c23]" : "border-transparent text-[#53675e]"}`}>
            Current policy
          </button>
        ) : null}
        <button type="button" onClick={() => setTab("scheduled")} className={`-mb-px border-b-2 pb-3 text-sm ${tab === "scheduled" ? "border-[#216746] font-medium text-[#112c23]" : "border-transparent text-[#53675e]"}`}>
          Scheduled policy
        </button>
      </div>

      {tab === "scheduled" && !scheduled ? (
        <div className="mt-5 rounded-[10px] border border-dashed border-[#dfe5df] bg-white px-5 py-10 text-center">
          <p className="font-medium text-[#112c23]">No scheduled policy</p>
          <p className="mt-1 text-sm text-[#53675e]">The current rules stay in place until you schedule a change for the next payroll cycle.</p>
          <Link href="/access-policy/edit?schedule=1" className={`${policyQuietButton} mt-4`}>
            Schedule a change
          </Link>
        </div>
      ) : (
        <>
          <section className="mt-5 flex flex-col gap-3 rounded-[10px] border border-[#dfe5df] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-11 items-center justify-center rounded-[10px] bg-[#e9f3ed]">
                <PolicyIcon name="shield" className="size-6" />
              </span>
              <div>
                <p className="text-[19px] font-semibold leading-[27px] text-[#112c23]">{portal.workspaceName}</p>
                <p className="text-sm text-[#53675e]">
                  {tab === "scheduled" ? "Starts 1 December 2026 · Next payroll cycle · Africa/Lagos" : "Current payroll cycle · 1–30 November 2026 · Africa/Lagos"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {tab === "scheduled" ? (
                <button type="button" className={policyQuietButton} onClick={() => setCancelOpen(true)}>
                  Cancel schedule
                </button>
              ) : null}
              <span className={`inline-flex h-[25px] items-center gap-1.5 rounded-[6px] px-2 text-xs font-medium ${tab === "scheduled" ? "bg-[#fcf3dd] text-[#825514]" : "bg-[#e4f2ea] text-[#285740]"}`}>
                <span className="size-[5px] rounded-[3px] bg-current" />
                {tab === "scheduled" ? "Scheduled" : "Active"}
              </span>
            </div>
          </section>

          <div className="mt-4 grid items-start gap-4 xl:grid-cols-[minmax(0,644px)_minmax(0,1fr)]">
            <section className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
              <h2 className="text-[18px] font-semibold leading-[26px] text-[#112c23]">Withdrawal rules</h2>
              <p className="mt-1 text-[13px] text-[#53675e]">Applies to each eligible employee.</p>
              <dl className="mt-3">
                {rules.map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between gap-4 border-b border-[#dfe5df] py-3 text-sm last:border-b-0">
                    <dt className="text-[#53675e]">{label}</dt>
                    <dd className="font-medium text-[#112c23]">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[13px] font-medium text-[#216746]">Wageet caps the employer’s percentage at 70%.</p>
            </section>
            <div className="space-y-4">
              <article className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
                <h2 className="text-[18px] font-semibold leading-[26px] text-[#112c23]">Employee impact</h2>
                <p className="mt-2 text-sm text-[#53675e]">See how confirmed earnings, personal limits and earlier withdrawals affect the next request.</p>
                <Link href="/access-policy/preview" className={`${policyQuietButton} mt-4`}>
                  Preview employee view
                </Link>
              </article>
              <article className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
                <h2 className="text-[18px] font-semibold leading-[26px] text-[#112c23]">Withdrawal checks</h2>
                <dl className="mt-3 space-y-3">
                  {[
                    ["Confirmed earnings", "Only employer-confirmed earnings count."],
                    ["Employee eligibility", "Active employment, verified identity, a linked workspace and the required tenure."],
                    ["Receiving account", "A verified employer-provided bank account is required."],
                    ["Authorisation", "The employee authorises each withdrawal with this workspace’s PIN."],
                  ].map(([label, body]) => (
                    <div key={label}>
                      <dt className="text-[13px] font-medium text-[#112c23]">{label}</dt>
                      <dd className="text-[13px] text-[#53675e]">{body}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            </div>
          </div>
        </>
      )}

      <div className="mt-4 flex gap-3 rounded-lg bg-[#f5f8f6] px-4 py-3">
        <PolicyIcon name="clock" className="mt-0.5 size-[17px]" />
        <div>
          <p className="text-sm font-medium text-[#112c23]">Payroll cut-off</p>
          <p className="mt-1 text-[13px] text-[#53675e]">Withdrawals pause at 23:59 WAT on the last withdrawal date set in Payroll Cycle. Daily limits reset at midnight in Africa/Lagos.</p>
        </div>
      </div>

      <PolicyDialog
        open={cancelOpen}
        title="Cancel the scheduled policy?"
        description={
          portal.hasCurrentPolicy
            ? "The policy scheduled for 1 December will be removed. The current policy will continue to apply."
            : "The policy scheduled for 1 December will be removed. Employees will have no access policy until you schedule one."
        }
        onClose={() => setCancelOpen(false)}
      >
        <button type="button" className={policyQuietButton} onClick={() => setCancelOpen(false)}>
          Keep schedule
        </button>
        <button
          type="button"
          className={policyDangerButton}
          onClick={() => {
            portal.cancelSchedule();
            setCancelOpen(false);
            setTab(portal.hasCurrentPolicy ? "current" : "scheduled");
          }}
        >
          Cancel schedule
        </button>
      </PolicyDialog>
    </div>
  );
}

function ruleRows(policy: Policy): [string, string][] {
  return [
    ["Employer access percentage", `${policy.percentage}%`],
    ["Minimum employment duration", `${policy.tenureDays} days`],
    ["Per transaction", naira(policy.perTransaction)],
    ["Per day", naira(policy.perDay)],
    ["Per payroll cycle", naira(policy.perCycle)],
    ["Minimum withdrawal", naira(policy.minimum)],
    ["Maximum withdrawals per cycle", `${policy.maxRequests} requests`],
  ];
}

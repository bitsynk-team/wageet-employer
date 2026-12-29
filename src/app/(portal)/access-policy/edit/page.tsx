"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PolicyDialog, PolicyIcon, policyPrimaryButton, policyQuietButton, policyDangerButton } from "@/components/portal/policy-ui";
import { usePortal } from "@/components/portal/store";
import { policy as seedPolicy } from "@/lib/mock-data";
import type { Policy } from "@/lib/types";

export default function EditPolicyPage() {
  return (
    <Suspense>
      <ConfigurePolicy />
    </Suspense>
  );
}

function ConfigurePolicy() {
  const params = useSearchParams();
  return <ConfigureScreen key={params.toString()} />;
}

function ConfigureScreen() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const schedule = params.get("schedule") === "1";
  const fromSetup = params.get("from") === "setup";
  const creating = params.get("create") === "1" || (!portal.hasCurrentPolicy && !schedule);
  const errorKey = params.get("error");
  const backHref = fromSetup ? "/get-started" : schedule ? "/access-policy?view=scheduled" : "/access-policy";
  const seed = creating ? seedPolicy : schedule ? (portal.scheduledPolicy ?? portal.policy) : portal.hasCurrentPolicy ? portal.policy : seedPolicy;
  const [form, setForm] = useState<Policy>(() => applyErrorSeed(seed, errorKey));
  const [baseline] = useState(form);
  const [errors, setErrors] = useState<Partial<Record<keyof Policy, string>>>(() => validate(applyErrorSeed(seed, errorKey), errorKey));
  const [retry, setRetry] = useState(params.get("saveError") === "1");
  const [discardOpen, setDiscardOpen] = useState(params.get("discard") === "1");
  const dirty = JSON.stringify(form) !== JSON.stringify(baseline) || params.get("discard") === "1";

  function leave() {
    if (dirty) setDiscardOpen(true);
    else router.push(backHref);
  }

  function save() {
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length) {
      setRetry(false);
      return;
    }
    const message = fromSetup || creating ? (creating && !fromSetup ? portal.saveScheduledPolicy(form) : portal.savePolicy(form)) : portal.saveScheduledPolicy(form);
    if (message) {
      setRetry(true);
      return;
    }
    router.push(creating && !fromSetup ? "/access-policy?view=scheduled" : backHref);
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <button type="button" onClick={leave} className="inline-flex items-center gap-2 text-sm font-medium text-[#112c23]">
        <PolicyIcon name="back" />
        {fromSetup ? "Get Started" : "Access policy"}
      </button>
      <h1 className="mt-3 text-[25px] font-semibold leading-9 text-[#112c23]">Configure access policy</h1>
      <p className="mt-1 text-sm text-[#53675e]">Set eligibility and withdrawal limits for everyone in this workspace.</p>
      <div className="mt-5 grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-4">
          <section className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
            <h2 className="text-[18px] font-semibold text-[#112c23]">Earnings access</h2>
            <p className="mt-1 text-sm text-[#53675e]">Apply the percentage to confirmed earnings in the current payroll cycle.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <PolicyField label="Employer access percentage" amount={form.percentage} suffix="%" hint="Enter 1–70%. Wageet sets the maximum." error={errors.percentage} onChange={(percentage) => setForm({ ...form, percentage })} />
              <PolicyField label="Minimum employment duration" amount={form.tenureDays} suffix="days" hint="Count from the start date. Enter 0 for no minimum." error={errors.tenureDays} onChange={(tenureDays) => setForm({ ...form, tenureDays })} />
            </div>
          </section>
          <section className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
            <h2 className="text-[18px] font-semibold text-[#112c23]">Withdrawal limits</h2>
            <p className="mt-1 text-sm text-[#53675e]">Set the limits for each employee. The lowest remaining limit applies.</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <PolicyField label="Per transaction" amount={form.perTransaction} money hint="Enter an amount up to the daily limit." error={errors.perTransaction} onChange={(perTransaction) => setForm({ ...form, perTransaction })} />
              <PolicyField label="Per day" amount={form.perDay} money hint="Enter an amount up to the payroll-cycle limit." error={errors.perDay} onChange={(perDay) => setForm({ ...form, perDay })} />
              <PolicyField label="Per payroll cycle" amount={form.perCycle} money hint="Enter an amount greater than zero." error={errors.perCycle} onChange={(perCycle) => setForm({ ...form, perCycle })} />
              <PolicyField label="Minimum withdrawal" amount={form.minimum} money hint="Enter an amount up to the per-transaction limit." error={errors.minimum} onChange={(minimum) => setForm({ ...form, minimum })} />
              <PolicyField label="Maximum withdrawals per cycle" amount={form.maxRequests} suffix="requests" hint="Enter at least one withdrawal." error={errors.maxRequests} onChange={(maxRequests) => setForm({ ...form, maxRequests })} />
            </div>
          </section>
          <div className="flex gap-3 rounded-lg bg-[#f5f8f6] px-4 py-3">
            <PolicyIcon name="clock" className="mt-0.5 size-[17px]" />
            <div>
              <p className="text-sm font-medium text-[#112c23]">Starts 1 December 2026</p>
              <p className="mt-1 text-[13px] text-[#53675e]">Applies next payroll cycle. Employees can withdraw once their earnings, bank details and funding are ready.</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={leave} className={policyQuietButton}>
              Cancel
            </button>
            <button type="button" onClick={save} className={policyPrimaryButton}>
              {retry ? "Retry save" : "Save policy"}
            </button>
          </div>
        </div>
        <div className="space-y-4">
          <aside className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
            <h2 className="flex items-center gap-2 text-[18px] font-semibold text-[#112c23]">
              <PolicyIcon name="shield-sm" />
              Wageet maximum
            </h2>
            <p className="mt-3 text-[32px] font-semibold leading-9 text-[#112c23]">70%</p>
            <p className="mt-2 text-sm text-[#53675e]">Your organisation can set any percentage from 1% up to Wageet’s system-wide cap.</p>
            <p className="mt-3 border-t border-[#dfe5df] pt-3 text-sm text-[#53675e]">Applies to {portal.workspaceName}</p>
          </aside>
          <aside className="rounded-[10px] border border-[#dfe5df] bg-white p-5">
            <h2 className="text-[18px] font-semibold text-[#112c23]">What an employee can access</h2>
            <p className="mt-2 text-sm text-[#53675e]">Example: 60% of ₦100,000 confirmed earnings gives ₦60,000. If an employee chooses 40% of that allowance, their personal limit is ₦24,000.</p>
            <Link href="/access-policy/preview" className={`${policyQuietButton} mt-4`}>
              Preview impact
            </Link>
          </aside>
          {retry ? (
            <div className="flex gap-2 rounded-[10px] bg-[#fdecec] px-4 py-3 text-sm text-[#b42318]">
              <PolicyIcon name="alert" className="mt-0.5 size-4" />
              <div>
                <p className="font-medium">We couldn’t save your policy.</p>
                <p>Your entries are still here. Edit a field or retry the save.</p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
      <PolicyDialog open={discardOpen} title="Discard your changes?" description="Your edits haven’t been saved. The current and scheduled policies will stay as they are." onClose={() => setDiscardOpen(false)}>
        <button type="button" className={policyQuietButton} onClick={() => setDiscardOpen(false)}>
          Keep editing
        </button>
        <button type="button" className={policyDangerButton} onClick={() => router.push(backHref)}>
          Discard changes
        </button>
      </PolicyDialog>
    </div>
  );
}

function applyErrorSeed(policy: Policy, errorKey: string | null): Policy {
  if (errorKey === "percentage" || errorKey === "all") return { ...policy, percentage: 75, ...(errorKey === "all" ? { perTransaction: 80000 } : {}) };
  if (errorKey === "transaction") return { ...policy, perTransaction: 80000 };
  if (errorKey === "daily") return { ...policy, perDay: 400000 };
  if (errorKey === "cycle") return { ...policy, perCycle: 0, perDay: 60000 };
  if (errorKey === "minimum") return { ...policy, minimum: 50000 };
  if (errorKey === "requests") return { ...policy, maxRequests: 0 };
  return policy;
}

function validate(form: Policy, force?: string | null): Partial<Record<keyof Policy, string>> {
  const next: Partial<Record<keyof Policy, string>> = {};
  if (form.percentage < 1 || form.percentage > 70) next.percentage = "Enter 1–70%. Wageet sets the maximum.";
  if (form.tenureDays < 0) next.tenureDays = "Employment duration cannot be negative.";
  if (form.perTransaction > form.perDay) next.perTransaction = "Enter an amount up to the daily limit.";
  if (form.perDay > form.perCycle) next.perDay = "Enter an amount up to the payroll-cycle limit.";
  if (form.perCycle <= 0) next.perCycle = "Enter an amount greater than zero.";
  if (form.minimum > form.perTransaction) next.minimum = "Enter an amount up to the per-transaction limit.";
  if (form.maxRequests < 1) next.maxRequests = "Enter at least one withdrawal.";
  if (force === "all") {
    next.percentage = "Enter 1–70%. Wageet sets the maximum.";
    next.perTransaction = "Enter an amount up to the daily limit.";
  }
  return next;
}

function PolicyField({
  label,
  amount,
  money,
  suffix,
  hint,
  error,
  onChange,
}: {
  label: string;
  amount: number;
  money?: boolean;
  suffix?: string;
  hint?: string;
  error?: string;
  onChange: (value: number) => void;
}) {
  const [text, setText] = useState(formatAmount(amount, money, suffix));
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-[#112c23]">{label}</span>
      <span className={`flex h-10 w-full min-w-0 items-center gap-1 rounded-[7px] border bg-white px-3 ${error ? "border-[#b42318]" : "border-[#dfe5df] focus-within:border-[#216746]"}`}>
        {money ? <span className="text-sm text-[#112c23]">₦</span> : null}
        <input
          inputMode="numeric"
          aria-label={label}
          className="h-full min-w-[4.5rem] flex-1 bg-transparent text-sm text-[#112c23] outline-none"
          value={text}
          onFocus={() => setText(String(amount))}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "");
            setText(next);
            onChange(next === "" ? 0 : Number(next));
          }}
          onBlur={() => setText(formatAmount(amount, money, suffix))}
        />
      </span>
      {error ? <span className="mt-1 block text-xs text-[#b42318]">{error}</span> : hint ? <span className="mt-1 block text-xs text-[#53675e]">{hint}</span> : null}
    </label>
  );
}

function formatAmount(amount: number, money?: boolean, suffix?: string) {
  if (money) return amount.toLocaleString("en-NG");
  if (suffix === "%") return `${amount}%`;
  return suffix ? `${amount} ${suffix}` : String(amount);
}

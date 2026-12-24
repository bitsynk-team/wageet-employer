"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SettingsFrame } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";

export default function PaymentSettingsPage() {
  const portal = usePortal();
  const params = useSearchParams();
  const [payer, setPayer] = useState(portal.salaryPayer);
  const [source, setSource] = useState(portal.salarySource);
  const [finalAmounts, setFinalAmounts] = useState(portal.salaryFinal);
  const [editing, setEditing] = useState(false);
  const [conflict, setConflict] = useState(false);
  const settingUp = payer === "wageet" && (!portal.salaryEnabled || editing);

  useEffect(() => {
    if (params.get("enabled") === "1") {
      portal.applyUiReview({ salaryPayer: "wageet", salaryEnabled: true, salarySource: "api", salaryFinal: false });
      setPayer("wageet");
      setEditing(false);
      setConflict(false);
      return;
    }
    if (params.get("setup") === "1" || params.get("conflict") === "1") {
      portal.applyUiReview({ salaryPayer: "wageet", salaryEnabled: false, salarySource: "api" });
      setPayer("wageet");
      setEditing(true);
      setConflict(params.get("conflict") === "1");
      return;
    }
    if (params.get("payer") === "organisation") {
      portal.applyUiReview({ salaryPayer: "organisation", salaryEnabled: false });
      setPayer("organisation");
      setEditing(false);
      setConflict(false);
    }
  }, [params]);
  const status = conflict ? "Needs attention" : portal.salaryEnabled && !editing ? "Enabled" : settingUp ? "Set up" : "Optional";

  return (
    <SettingsFrame
      description="Manage your payroll schedule and decide who pays employees on payday."
      aside={(
        <aside className="rounded-[12px] border border-[#dce4dd] bg-[#f5f7f3] p-4 text-sm text-[#52665b]">
          <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#ebf1fa]">
            <img src="/icons/settings/date-aside.svg" alt="" className="size-4" />
          </span>
          <h2 className="mt-2 text-base font-semibold text-[#142e24]">Salary calculation</h2>
          <p className="mt-1">Your organisation calculates tax, pension and other deductions.</p>
          <div className="mt-3 h-px bg-[#dfe5dd]" />
          <h2 className="mt-3 text-sm font-semibold text-[#142e24]">One payment per cycle</h2>
          <p className="mt-1">Wageet pays everyone in the approved run, including employees who made no early withdrawals.</p>
        </aside>
      )}
    >
      <section className="rounded-[12px] border border-[#dce4dd] bg-white px-1.5 pt-3.5 pb-1.5">
        <div className="flex h-[42px] items-center justify-between px-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-[#ebf1fa]">
              <img src="/icons/settings/date-lg.svg" alt="" className="size-[22px]" />
            </span>
            <h2 className="text-xl font-semibold text-[#142e24]">Current payroll cycle</h2>
          </div>
          <Link href="/settings/payroll" className="inline-flex h-8 items-center rounded-lg border border-[#dfe5dd] px-4 text-sm font-medium text-[#162e25]">View schedule</Link>
        </div>
        <div className="mx-3.5 mt-1 h-px bg-[#e9ede8]" />
        <div className="px-3.5 py-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-lg font-semibold text-[#162e25]">November 2026</p>
            <span className="inline-flex h-[22px] items-center gap-1 rounded bg-[#eceeec] px-2 text-xs font-medium text-[#4e6358]"><span className="size-[5px] rounded-full bg-[#4e6358]" />Monthly</span>
          </div>
          <dl className="mt-2 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[#4e6358]">Withdrawal cut-off</dt><dd className="font-medium text-[#162e25]">28 Nov · 23:59 WAT</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#4e6358]">Payday</dt><dd className="font-medium text-[#162e25]">30 Nov 2026</dd></div>
          </dl>
        </div>
      </section>

      <section className="mt-4 rounded-[12px] border border-[#dce4dd] bg-white px-1.5 pt-3.5 pb-1.5">
        <div className="flex h-[42px] items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-[#fff0e7]">
              <img src="/icons/settings/wallet.svg" alt="" className="size-[22px]" />
            </span>
            <h2 className="text-lg font-semibold text-[#142e24]">Salary payments</h2>
          </div>
          <span className={`inline-flex h-[22px] items-center gap-1 rounded px-2 text-xs font-medium ${status === "Enabled" ? "bg-[#e7f2e4] text-[#206a49]" : status === "Needs attention" ? "bg-[#fff4d9] text-[#80570c]" : status === "Set up" ? "bg-[#eaf2f9] text-[#245c85]" : "bg-[#eceeec] text-[#4e6358]"}`}>
            <span className="size-[5px] rounded-full bg-current" />
            {status}
          </span>
        </div>
        <div className="mx-4 mt-1 h-px bg-[#e9ede8]" />

        {portal.salaryEnabled && !editing ? (
          <div className="space-y-3 px-4 py-4 text-sm">
            <Row label="Salary payments by" value="Wageet" />
            <Row label="Source" value={portal.salarySource === "api" ? "Acme payroll API" : "Excel or CSV file"} />
            <Row label="Imported amount" value={portal.salaryFinal ? "Final amount to transfer" : "Net pay before Wageet withdrawals"} />
            <Row label="Sole payroll approver" value={portal.approver} />
            <p className="flex items-start gap-2 text-sm text-[#245c85]">
              <img src="/icons/settings/info.svg" alt="" className="mt-0.5 size-4 shrink-0" />
              Your organisation provides take-home pay. Wageet sends the approved balance to each employee.
            </p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-3 text-sm font-medium" onClick={() => { setPayer("wageet"); setEditing(true); }}>Edit payment settings</button>
              <Link href="/payroll" className="inline-flex h-10 items-center rounded-lg bg-[#113829] px-3 text-sm font-medium text-white">View payroll run</Link>
            </div>
          </div>
        ) : (
          <div className="px-4 py-4">
            <p className="text-sm font-medium text-[#162e25]">Who pays employees on payday?</p>
            <div className="mt-2 flex flex-wrap gap-8">
              <Choice selected={payer === "organisation"} title="My organisation" onClick={() => { setPayer("organisation"); setConflict(false); portal.setSalaryPayer("organisation"); }} />
              <Choice selected={payer === "wageet"} title="Wageet" onClick={() => { setPayer("wageet"); portal.startSalarySetup(); }} />
            </div>
            {payer === "organisation" ? (
              <div className="mt-3">
                <p className="flex items-start gap-2 text-sm text-[#245c85]">
                  <img src="/icons/settings/info.svg" alt="" className="mt-0.5 size-4 shrink-0" />
                  Your organisation pays salaries. Send completed withdrawals to payroll first.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f3f5f0] px-3 py-2">
                  <p className="text-sm text-[#4e6358]">Send withdrawal amounts to your payroll system.</p>
                  <Link href="/integrations/payroll-deductions" className="inline-flex h-9 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-sm font-medium">Set up delivery</Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-medium text-[#162e25]">Where will salary amounts come from?</p>
                  <div className="mt-2 flex flex-wrap gap-8">
                    <Choice selected={source === "api"} title="Acme payroll API" onClick={() => setSource("api")} />
                    <Choice selected={source === "file"} title="Excel or CSV file" onClick={() => setSource("file")} />
                  </div>
                </div>
                <label className="flex items-start gap-2 text-sm text-[#162e25]">
                  <input type="checkbox" className="mt-1 size-4 accent-[#216746]" checked={finalAmounts} onChange={(event) => setFinalAmounts(event.target.checked)} />
                  <span>
                    <span className="font-medium">My payroll already deducts Wageet withdrawals</span>
                    <span className="mt-1 block text-[#4e6358]">{finalAmounts ? "Wageet pays the supplied amounts without deducting withdrawals again." : "Use pay after tax and pension. Wageet subtracts completed withdrawals once."}</span>
                  </span>
                </label>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#dce4dd] px-3 py-3 text-sm">
                  <span>
                    <span className="block text-[#4e6358]">Sole payroll approver</span>
                    <span className="font-medium text-[#162e25]">{portal.approver} · {portal.approver === "Shai Hulud" ? "Workspace owner" : "Finance admin"}</span>
                  </span>
                  <Link href="/roles" className="inline-flex h-8 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium">Change</Link>
                </div>
                {conflict ? (
                  <div className="rounded-xl bg-[#fff4e8] px-3 py-3 text-sm text-[#9a6700]">
                    <p className="font-medium">Salary payments are still on in Acme payroll</p>
                    <p className="mt-1">Turn them off there, then check the connection again.</p>
                  </div>
                ) : (
                  <p className="flex items-start gap-2 rounded-lg bg-[#eaf2f9] px-3 py-2 text-sm text-[#245c85]">
                    <img src="/icons/settings/info.svg" alt="" className="mt-0.5 size-4 shrink-0" />
                    Turn off salary transfers in your other payroll system to avoid paying twice.
                  </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-3 text-sm" onClick={() => { setPayer("organisation"); setConflict(false); setEditing(false); }}>Cancel</button>
                  {conflict ? (
                    <button type="button" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={() => { portal.saveSalarySetup({ source, finalAmounts }); setConflict(false); setEditing(false); }}>Check connection</button>
                  ) : (
                    <button type="button" className="h-10 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={() => setConflict(true)}>Enable salary payments</button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </SettingsFrame>
  );
}

function Choice({ selected, title, onClick }: { selected: boolean; title: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-9 items-center gap-3 text-sm text-[#162e25]">
      <span className={`inline-flex size-5 items-center justify-center rounded-full border-[1.5px] ${selected ? "border-[#216746]" : "border-[#99aca1]"}`}>
        {selected ? <span className="size-2.5 rounded-full bg-[#216746]" /> : null}
      </span>
      {title}
    </button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[#4e6358]">{label}</span>
      <span className="text-right font-medium text-[#162e25]">{value}</span>
    </div>
  );
}

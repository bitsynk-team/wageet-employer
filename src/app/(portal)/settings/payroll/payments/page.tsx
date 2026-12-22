"use client";

import Link from "next/link";
import { useState } from "react";
import { SettingsFrame } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";

export default function PaymentSettingsPage() {
  const portal = usePortal();
  const [payer, setPayer] = useState(portal.salaryPayer);
  const [source, setSource] = useState(portal.salarySource);
  const [finalAmounts, setFinalAmounts] = useState(portal.salaryFinal);
  const [editing, setEditing] = useState(false);
  const [conflict, setConflict] = useState(false);
  const settingUp = payer === "wageet" && (!portal.salaryEnabled || editing);

  return (
    <SettingsFrame
      description="Manage your payroll schedule and decide who pays employees on payday."
      aside={(
        <aside className="rounded-2xl border border-[#e6ebe4] bg-[#f7f8f4] p-4 text-sm text-[#4e6358]">
          <h2 className="font-semibold text-[#162e25]">Salary calculation</h2>
          <p className="mt-1">Your organisation calculates tax, pension and other deductions.</p>
          <h2 className="mt-4 font-semibold text-[#162e25]">One payment per cycle</h2>
          <p className="mt-1">Wageet pays everyone in the approved run, including employees who made no early withdrawals.</p>
        </aside>
      )}
    >
      <section className="rounded-2xl border border-[#e6ebe4] bg-[#f7f8f4] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-[#162e25]">Current payroll cycle</h2>
          <Link href="/settings/payroll" className="text-sm font-medium text-[#1a6849]">View schedule</Link>
        </div>
        <div className="mt-3 rounded-xl bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-lg font-semibold text-[#162e25]">November 2026</p>
            <span className="rounded-full bg-[#f4f5ef] px-2 py-1 text-xs text-[#526459]">Monthly</span>
          </div>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[#4e6358]">Withdrawal cut-off</dt><dd className="font-medium">28 Nov · 23:59 WAT</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[#4e6358]">Payday</dt><dd className="font-medium">30 Nov 2026</dd></div>
          </dl>
        </div>
      </section>

      <section className="mt-4 rounded-2xl border border-[#e6ebe4] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-[#162e25]">Salary payments</h2>
          <span className="rounded-full bg-[#f4f5ef] px-2 py-1 text-xs text-[#526459]">{conflict ? "Needs attention" : portal.salaryEnabled && !editing ? "Enabled" : settingUp ? "Set up" : "Optional"}</span>
        </div>

        {portal.salaryEnabled && !editing ? (
          <div className="mt-4 space-y-3 text-sm">
            <Row label="Salary payments by" value="Wageet" />
            <Row label="Source" value={portal.salarySource === "api" ? "Acme payroll API" : "Excel or CSV file"} />
            <Row label="Imported amount" value={portal.salaryFinal ? "Final amount to transfer" : "Net pay before Wageet withdrawals"} />
            <Row label="Sole payroll approver" value={portal.approver} />
            <p className="rounded-lg bg-[#f4f6f3] px-3 py-2 text-[#4e6358]">Your organisation provides take-home pay. Wageet sends the approved balance to each employee.</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-3 text-sm font-medium" onClick={() => { setPayer("wageet"); setEditing(true); }}>Edit payment settings</button>
              <Link href="/payroll" className="inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white">View payroll run</Link>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <p className="text-sm font-medium text-[#162e25]">Who pays employees on payday?</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <Choice selected={payer === "organisation"} title="My organisation" onClick={() => { setPayer("organisation"); setConflict(false); portal.setSalaryPayer("organisation"); }} />
              <Choice selected={payer === "wageet"} title="Wageet" onClick={() => { setPayer("wageet"); portal.startSalarySetup(); }} />
            </div>
            {payer === "organisation" ? (
              <div className="mt-4 rounded-xl bg-[#f4f6f3] p-3">
                <p className="text-sm text-[#4e6358]">Your organisation pays salaries. Send completed withdrawals to payroll first.</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm text-[#162e25]">Send withdrawal amounts to your payroll system.</p>
                  <Link href="/integrations/payroll-deductions" className="inline-flex h-9 items-center rounded-lg border border-[#dce4de] bg-white px-3 text-sm font-medium">Set up delivery</Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div>
                  <p className="text-sm font-medium text-[#162e25]">Where will salary amounts come from?</p>
                  <div className="mt-2 grid gap-2 sm:grid-cols-2">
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
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#f4f6f3] px-3 py-3 text-sm">
                  <span>Sole payroll approver · {portal.approver} · {portal.approver === "Shai Hulud" ? "Workspace owner" : "Finance admin"}</span>
                  <Link href="/roles" className="font-medium text-[#1a6849]">Change</Link>
                </div>
                {conflict ? (
                  <div className="rounded-xl bg-[#fff4e8] px-3 py-3 text-sm text-[#9a6700]">
                    <p className="font-medium">Salary payments are still on in Acme payroll</p>
                    <p className="mt-1">Turn them off there, then check the connection again.</p>
                  </div>
                ) : (
                  <p className="text-sm text-[#4e6358]">Turn off salary transfers in your other payroll system to avoid paying twice.</p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-3 text-sm" onClick={() => { setPayer("organisation"); setConflict(false); setEditing(false); }}>Cancel</button>
                  {conflict ? (
                    <button type="button" className="h-10 rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => { portal.saveSalarySetup({ source, finalAmounts }); setConflict(false); setEditing(false); }}>Check connection</button>
                  ) : (
                    <button type="button" className="h-10 rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => setConflict(true)}>Enable salary payments</button>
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
    <button type="button" onClick={onClick} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-sm ${selected ? "border-[#216746] bg-[#f4faf6] font-medium text-[#162e25]" : "border-[#e4e4e7] text-[#4e6358]"}`}>
      <span className={`size-3.5 shrink-0 rounded-full border ${selected ? "border-[#216746] bg-[#216746]" : "border-[#c5cdc8]"}`} />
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

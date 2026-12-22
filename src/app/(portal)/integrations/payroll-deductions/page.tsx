"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { salaryPeople } from "@/lib/salary-data";
import { usePortal } from "@/components/portal/store";

export default function PayrollDeductionsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading payroll deductions…</p>}>
      <PayrollDeductions />
    </Suspense>
  );
}

function PayrollDeductions() {
  const portal = usePortal();
  const params = useSearchParams();
  const [menuOpen, setMenuOpen] = useState(false);
  const [matchOpen, setMatchOpen] = useState(false);
  const [forceMissing, setForceMissing] = useState(params.get("missing") === "1");
  const unmatched = !portal.femiMatched || forceMissing;
  const locked = ["awaiting-report", "report-check", "wrong-report", "empty-report", "difference", "reconciled", "payroll-check", "response-delayed", "delivery-failed"].includes(portal.payrollPhase);
  const matched = params.get("empty") === "1" ? [] : salaryPeople.filter((person) => person.withdrawn > 0);
  const empty = matched.length === 0;

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[26px] font-semibold text-[#162e25]">Payroll deductions</h1>
      <p className="mt-1 text-sm text-[#4e6358]">Send early withdrawals to payroll. Your organisation pays the remaining salaries.</p>
      {locked ? null : (
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/dashboard/payroll-close" className="inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white">Open payroll close</Link>
          <Link href="/settings/payroll/payments" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium">Salary payments</Link>
          {unmatched ? <button type="button" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium" onClick={() => setMatchOpen(true)}>Match employee</button> : null}
        </div>
      )}

      <section className="mt-4 rounded-2xl border border-[#e4e4e7] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold text-[#162e25]">Receive earnings</h2>
            <p className="mt-1 text-sm text-[#4e6358]">Work records update earned pay during the cycle.</p>
          </div>
          <span className="rounded-full bg-[#e7f6ee] px-2 py-1 text-xs font-medium text-[#17803d]">Connected</span>
        </div>
          <p className="mt-2 text-sm text-[#162e25]">Acme payroll API</p>
          <p className="text-sm text-[#4e6358]">{empty ? "Waiting for first sync" : "Last sync · 28 Nov 2026, 08:00 WAT"}</p>
      </section>

      <section className="mt-4 rounded-2xl border border-[#e4e4e7] p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold text-[#162e25]">Send withdrawal deductions</h2>
            <p className="mt-1 text-sm text-[#4e6358]">{locked ? "The amounts and payroll IDs are saved for this cycle." : portal.deductionDelivery === "api" ? "Send settled withdrawals to payroll and check the results automatically." : "Import the workbook into PaidHR, then return the updated payroll report."}</p>
          </div>
          <span className="rounded-full bg-[#f4f5ef] px-2 py-1 text-xs text-[#526459]">{locked ? "Locked" : portal.deductionDelivery === "api" ? "Automatic" : "File upload"}</span>
        </div>
        <div className="relative mt-3">
          <p className="text-xs text-[#4e6358]">Delivery method</p>
          <button type="button" disabled={locked} className="mt-1 flex h-10 w-full max-w-sm items-center justify-between rounded-lg border border-[#dfe5dd] px-3 text-sm disabled:bg-[#f4f6f3]" onClick={() => setMenuOpen((open) => !open)}>
            {portal.deductionDelivery === "api" ? "Acme payroll API" : "PaidHR workbook"}
          </button>
          {menuOpen && !locked ? (
            <div className="absolute z-10 mt-1 w-full max-w-sm rounded-xl border border-[#e4e4e7] bg-white p-1 shadow-lg">
              <button type="button" className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f4f6f3]" onClick={() => { portal.setDeductionDelivery("file"); setMenuOpen(false); }}>PaidHR workbook</button>
              <button type="button" className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f4f6f3]" onClick={() => { portal.setDeductionDelivery("api"); setMenuOpen(false); }}>Acme payroll API</button>
            </div>
          ) : null}
        </div>
        {locked ? <p className="mt-3 text-sm text-[#4e6358]">ACM-NOV-2026 · 4 employees · ₦90,000 already paid</p> : null}
        {locked ? <p className="mt-3 text-sm text-[#4e6358]">November payroll is locked to prevent duplicate deductions.</p> : null}
        {!locked && !unmatched && !empty ? <p className="mt-3 text-sm text-[#4e6358]">All 4 employees matched. You can change the delivery method until you close payroll.</p> : null}
      </section>

      <section className="mt-4">
        <h2 className="font-semibold text-[#162e25]">Employee matching</h2>
        <p className="mt-1 text-sm text-[#4e6358]">{empty ? "Matches appear here after your payroll system sends its first employee records." : locked ? "These payroll IDs were used for November. You can change the delivery method next cycle." : "Wageet uses each payroll ID to apply the right deduction to the right employee."}</p>
        {empty ? (
          <div className="mt-4 rounded-2xl border border-[#e4e4e7] px-4 py-8 text-center">
            <p className="font-medium text-[#162e25]">No employee records yet</p>
            <p className="mt-1 text-sm text-[#4e6358]">Sync your payroll records to match employees with their payroll IDs.</p>
            <button type="button" className="mt-3 inline-flex h-10 items-center rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => portal.notify("Employee records synced from Acme payroll.")}>Sync employees</button>
          </div>
        ) : (
          <div className="mt-3 max-w-full overflow-x-auto rounded-2xl border border-[#e4e4e7]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="bg-[#f3f5f0] text-xs text-[#52655b]">{["Employee", "Wageet ID", "Payroll ID", "Status"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
              <tbody>
                {matched.map((person) => {
                  const missing = unmatched && person.name === "Femi Balogun";
                  return (
                    <tr key={person.payrollId} className="border-t border-[#eef1ec]">
                      <td className="px-4 py-3 font-medium">{person.name}</td>
                      <td className="px-4 py-3">{person.wageetId}</td>
                      <td className="px-4 py-3">{missing ? "—" : person.payrollId}</td>
                      <td className="px-4 py-3">{missing ? "No match" : "Matched"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {matchOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={() => setMatchOpen(false)} />
          <div role="dialog" aria-modal="true" className="relative z-10 w-full max-w-[492px] rounded-2xl bg-white p-6">
            <h2 className="text-2xl font-semibold text-[#142e24]">Match Femi Balogun?</h2>
            <p className="mt-2 text-sm text-[#52655b]">Link Wageet ID ACM-0051 to Femi Balogun in payroll (EMP-0126). This match will also apply to future cycles.</p>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm" onClick={() => setMatchOpen(false)}>Cancel</button>
              <button type="button" className="h-10 rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => { portal.matchFemi(); setForceMissing(false); setMatchOpen(false); }}>Confirm match</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

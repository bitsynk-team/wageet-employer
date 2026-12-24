"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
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
  const [synced, setSynced] = useState(params.get("empty") !== "1");
  const missingParam = params.get("missing") === "1";
  const emptyParam = params.get("empty") === "1";
  const menuRef = useRef<HTMLDivElement>(null);
  const unmatched = !portal.femiMatched || forceMissing;
  const locked = ["awaiting-report", "report-check", "wrong-report", "empty-report", "difference", "reconciled", "payroll-check", "response-delayed", "delivery-failed"].includes(portal.payrollPhase);
  const matched = synced ? salaryPeople.filter((person) => person.withdrawn > 0) : [];
  const empty = matched.length === 0;
  const fileDelivery = portal.deductionDelivery === "file";

  useEffect(() => {
    setForceMissing(missingParam);
    setSynced(!emptyParam);
  }, [missingParam, emptyParam]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("mousedown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold text-[#09090b]">Payroll deductions</h1>
          <p className="mt-1 text-sm text-[#646a6b]">Send early withdrawals to payroll. Your organisation pays the remaining salaries.</p>
        </div>
        {locked || empty ? null : unmatched ? (
          <button type="button" className={primary} onClick={() => setMatchOpen(true)}>Match employee</button>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Link href="/integrations/salary-payments" className={quiet}>Salary payments</Link>
            <Link href="/dashboard/payroll-close" className={primary}>Open payroll close</Link>
          </div>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex size-[42px] items-center justify-center rounded-[11px] bg-[#e1f4ef]">
              <img src="/icons/int/api.svg" alt="" className="size-[22px]" />
            </span>
            <StatusChip label="Connected" tone="green" />
          </div>
          <h2 className="mt-3 text-[18px] font-medium text-[#09090b]">Receive earnings</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Work records update earned pay during the cycle.</p>
          <div className="mt-4 flex h-11 items-center justify-between gap-3 rounded-lg bg-[#f3f5f0] px-3">
            <p className="text-sm font-medium text-[#162e25]">Acme payroll API</p>
            <p className="text-xs text-[#4e6358]">{empty ? "Waiting for first sync" : "Last sync · 28 Nov 2026, 08:00 WAT"}</p>
          </div>
        </section>

        <section className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <span className={`inline-flex size-[42px] items-center justify-center rounded-[11px] ${fileDelivery ? "bg-[#fff4e5]" : "bg-[#e1f4ef]"}`}>
              <img src={fileDelivery ? "/icons/int/sheet.svg" : "/icons/int/api.svg"} alt="" className="size-[22px]" />
            </span>
            <StatusChip label={locked ? "Locked" : fileDelivery ? "File upload" : "Automatic"} tone={locked ? "muted" : fileDelivery ? "blue" : "blue"} />
          </div>
          <h2 className="mt-3 text-[18px] font-medium text-[#09090b]">Send withdrawal deductions</h2>
          <p className="mt-1 text-sm text-[#646a6b]">{locked ? "The amounts and payroll IDs are saved for this cycle." : fileDelivery ? "Import the workbook into PaidHR, then return the updated payroll report." : "Send settled withdrawals to payroll and check the results automatically."}</p>
          {locked ? (
            <div className="mt-4 flex h-11 items-center gap-2 rounded-lg bg-[#f3f5f0] px-3 text-sm text-[#4e6358]">
              <img src="/icons/payroll/lock.svg" alt="" className="size-4 shrink-0" />
              ACM-NOV-2026 · 4 employees · ₦90,000 already paid
            </div>
          ) : (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
              <p className="w-[192px] shrink-0 text-sm font-medium text-[#162e25]">Delivery method</p>
              <div ref={menuRef} className="relative min-w-0 flex-1">
                <button type="button" className={`flex h-10 w-full items-center justify-between rounded-lg border bg-white px-3 text-sm text-[#162e25] ${menuOpen ? "border-[#1a6849]" : "border-[#dfe5df]"}`} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
                  {fileDelivery ? "PaidHR workbook" : "Acme payroll API"}
                  <img src="/icons/chevron-down.svg" alt="" className={`size-4 ${menuOpen ? "rotate-180" : ""}`} />
                </button>
                {menuOpen ? (
                  <div className="absolute z-20 mt-1 w-full rounded-[9px] border border-[#dfe5df] bg-white p-1.5 shadow-[0px_4px_12px_rgba(13,33,23,0.13)]">
                    <DeliveryOption label="PaidHR workbook" icon={fileDelivery ? "/icons/payroll/check.svg" : "/icons/int/upload.svg"} selected={fileDelivery} onClick={() => { portal.setDeductionDelivery("file"); setMenuOpen(false); }} />
                    <DeliveryOption label="Acme payroll API" icon={!fileDelivery ? "/icons/payroll/check.svg" : "/icons/int/api.svg"} selected={!fileDelivery} onClick={() => { portal.setDeductionDelivery("api"); setMenuOpen(false); }} />
                  </div>
                ) : null}
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="mt-4 rounded-[10px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-medium text-[#09090b]">Employee matching</h2>
        <p className="mt-1 text-sm text-[#646a6b]">{empty ? "Matches appear here after your payroll system sends its first employee records." : locked ? "These payroll IDs were used for November. You can change the delivery method next cycle." : "Wageet uses each payroll ID to apply the right deduction to the right employee."}</p>
        {empty ? (
          <div className="mt-3 rounded-[11px] border border-[#dfe5dd] px-4 py-12 text-center">
            <span className="mx-auto inline-flex size-10 items-center justify-center rounded-full bg-[#eef5fb]">
              <img src="/icons/help/users.svg" alt="" className="size-5" />
            </span>
            <p className="mt-3 font-medium text-[#162e25]">No employee records yet</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-[#4e6358]">Sync your payroll records to match employees with their payroll IDs.</p>
            <button type="button" className={`${quiet} mt-4`} onClick={() => { setSynced(true); portal.notify("Employee records synced from Acme payroll."); }}>Sync employees</button>
          </div>
        ) : (
          <>
            <div className="mt-3 max-w-full overflow-x-auto rounded-[11px] border border-[#dfe5dd]">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="bg-[#f6f6f6] text-xs text-[#4e6358]">
                    {["Employee", "Wageet ID", "Payroll ID", "Status"].map((heading) => <th key={heading} className="px-4 py-2.5 font-medium">{heading}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {matched.map((person) => {
                    const missing = unmatched && person.name === "Femi Balogun";
                    return (
                      <tr key={person.payrollId} className={`border-t border-dashed border-[#dfe5df] ${missing ? "bg-[#fff8ee]" : ""}`}>
                        <td className="px-4 py-3.5 font-medium text-[#162e25]">{person.name}</td>
                        <td className="px-4 py-3.5 text-[#4e6358]">{person.wageetId}</td>
                        <td className="px-4 py-3.5 text-[#4e6358]">{missing ? "—" : person.payrollId}</td>
                        <td className="px-4 py-3.5"><StatusChip label={missing ? "No match" : "Matched"} tone={missing ? "amber" : "green"} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {locked ? (
              <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#eef5fb] px-3 py-3 text-sm text-[#245c85]">
                <img src="/icons/payroll/lock.svg" alt="" className="size-4 shrink-0" />
                November payroll is locked to prevent duplicate deductions.
              </div>
            ) : unmatched ? (
              <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#fff4e8] px-3 py-3 text-sm text-[#9a6700]">
                <img src="/icons/tx/alert.svg" alt="" className="size-4 shrink-0" />
                3 of 4 employees matched. Check Femi Balogun’s payroll ID before continuing.
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 rounded-[12px] bg-[#e1f4ef] px-3 py-3 text-sm text-[#1a6849]">
                <img src="/icons/payroll/check.svg" alt="" className="size-4 shrink-0" />
                All 4 employees matched. You can change the delivery method until you close payroll.
              </div>
            )}
          </>
        )}
      </section>

      {matchOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" className="absolute inset-0 bg-[#112820]/45" aria-label="Close dialog" onClick={() => setMatchOpen(false)} />
          <div role="dialog" aria-modal="true" aria-labelledby="match-title" className="relative z-10 w-full max-w-[473px] rounded-[12px] border border-[#dfe5df] bg-white p-6 shadow-[0px_12px_32px_rgba(15,42,31,0.18)]">
            <div className="flex items-start justify-between gap-3">
              <h2 id="match-title" className="text-[18px] font-semibold text-[#162e25]">Match Femi Balogun?</h2>
              <button type="button" aria-label="Close" className="inline-flex size-9 items-center justify-center rounded-lg border border-[#dfe5df] text-[#162e25]" onClick={() => setMatchOpen(false)}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /></svg>
              </button>
            </div>
            <p className="mt-4 text-sm text-[#245c85]">Link Wageet ID ACM-0051 to Femi Balogun in payroll (EMP-0126). This match will also apply to future cycles.</p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button type="button" className={`${quiet} min-w-[120px] justify-center`} onClick={() => setMatchOpen(false)}>Cancel</button>
              <button type="button" className={`${primary} min-w-[120px] justify-center`} onClick={() => { portal.matchFemi(); setForceMissing(false); setMatchOpen(false); }}>Confirm match</button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function DeliveryOption({ label, icon, selected, onClick }: { label: string; icon: string; selected: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`flex h-10 w-full items-center gap-2 rounded-lg px-3 text-left text-sm text-[#162e25] ${selected ? "bg-[#e6f2e5]" : "hover:bg-[#f4f6f3]"}`} onClick={onClick}>
      <img src={icon} alt="" className="size-[18px]" />
      {label}
    </button>
  );
}

function StatusChip({ label, tone }: { label: string; tone: "green" | "blue" | "amber" | "muted" }) {
  const styles = {
    green: "bg-[#e1f4ef] text-[#236355]",
    blue: "bg-[#eef3f8] text-[#315c87]",
    amber: "bg-[#fff4e5] text-[#855211]",
    muted: "bg-[#f6f7f7] text-[#646a6b]",
  } as const;
  const dots = {
    green: "bg-[#236355]",
    blue: "bg-[#315c87]",
    amber: "bg-[#855211]",
    muted: "bg-[#646a6b]",
  } as const;
  return (
    <span className={`inline-flex h-[22px] items-center gap-[5px] rounded px-[7px] text-[12px] font-medium ${styles[tone]}`}>
      <span className={`size-[5px] rounded-[3px] ${dots[tone]}`} />
      {label}
    </span>
  );
}

const primary = "inline-flex h-9 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white";
const quiet = "inline-flex h-9 items-center rounded-lg border border-[#dfe5df] bg-white px-4 text-sm font-medium text-[#162e25]";

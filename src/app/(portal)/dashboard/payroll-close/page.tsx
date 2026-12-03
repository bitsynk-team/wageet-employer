"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { naira } from "@/lib/mock-data";

const rows = [
  { name: "Ada Okafor", id: "ACM-0018", amount: 12500, adjustment: "−₦1,200", readiness: "Needs review", href: "/transactions/wgt-009142" },
  { name: "Mariam Bello", id: "ACM-0026", amount: 8000, adjustment: "₦0", readiness: "Ready" },
  { name: "Chidi Nwosu", id: "ACM-0034", amount: 6500, adjustment: "₦0", readiness: "Ready" },
  { name: "Femi Balogun", id: "ACM-0051", amount: 5000, adjustment: "₦0", readiness: "Pending", href: "/transactions/wgt-009117" },
];

const statuses = ["All statuses", "Needs review", "Ready", "Pending"];

const tones: Record<string, string> = {
  "Needs review": "bg-[#fff2df] text-[#966027]",
  Ready: "bg-[#e7f2e4] text-[#206a49]",
  Pending: "bg-[#fff2df] text-[#966027]",
};

export default function PayrollClosePage() {
  const [status, setStatus] = useState("All statuses");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const visible = rows.filter((row) => status === "All statuses" || row.readiness === status);
  const outstanding = rows.filter((row) => row.readiness !== "Ready").length;

  useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menuOpen]);

  useEffect(() => {
    if (!reviewOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setReviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [reviewOpen]);

  return (
    <div className="px-5 py-5">
      <Link href="/dashboard" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-4 text-sm font-medium text-[#142e24]">
        Back to dashboard
      </Link>
      <h1 className="mt-3 text-[29px] leading-none font-semibold text-[#142e24]">Payroll close</h1>
      <p className="mt-2 text-[15px] text-[#52655b]">Reconcile settled employee deductions before freezing the November payroll.</p>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <Card label="Payroll cycle" value="November 2026" />
        <Card label="Settled deductions" value={naira(27000)} mint />
        <Card label="Reconciliation" value={`${outstanding} items to review`} />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            className="inline-flex h-[39px] w-[188px] items-center justify-between rounded-[7px] border border-[#dfe5dd] bg-white px-3 text-[13px] font-medium text-[#142e24]"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {status}
            <img src="/icons/chevron-down.svg" alt="" className="h-4 w-4" />
          </button>
          {menuOpen ? (
            <ul role="listbox" className="absolute top-11 left-0 z-20 w-[188px] overflow-hidden rounded-lg border border-[#dfe5dd] bg-white py-1 shadow-[0_5px_16px_rgba(10,31,20,0.15)]">
              {statuses.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={item === status}
                    className={`flex h-9 w-full items-center px-3 text-left text-[13px] ${item === status ? "bg-[#f3f5f0] font-medium text-[#142e24]" : "text-[#52655b]"}`}
                    onClick={() => {
                      setStatus(item);
                      setMenuOpen(false);
                    }}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <button type="button" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#113829] px-3 text-sm font-medium text-white" onClick={() => setReviewOpen(true)}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
            <path d="M3.75 3.125H11.25C12.2855 3.125 13.125 3.96447 13.125 5V11.25C13.125 12.2855 12.2855 13.125 11.25 13.125H3.75C2.71447 13.125 1.875 12.2855 1.875 11.25V5C1.875 3.96447 2.71447 3.125 3.75 3.125Z" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4.375 1.875V5M10.625 1.875V5M1.875 6.875H13.125M5 9.375H6.875" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Review cut-off
        </button>
      </div>

      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-[11px] border border-[#dfe5dd] bg-white">
        <div className="min-w-[760px]">
          <div className="grid h-10 grid-cols-[minmax(160px,1.4fr)_140px_140px_130px_150px_36px] items-center bg-[#f3f5f0] px-4 text-xs font-medium text-[#52655b]">
            <span>Employee</span>
            <span>Employee ID</span>
            <span>Payout amount</span>
            <span>Adjustment</span>
            <span>Readiness</span>
            <span />
          </div>
          {visible.length === 0 ? (
            <div className="px-4 py-5">
              <p className="text-[15px] font-semibold text-[#142e24]">No deductions match this status</p>
              <p className="mt-1 text-[13px] text-[#52655b]">Choose All statuses to see the full cycle.</p>
            </div>
          ) : (
            visible.map((row) => (
              <div key={row.id} className="grid h-[60px] grid-cols-[minmax(160px,1.4fr)_140px_140px_130px_150px_36px] items-center border-t border-[#eef1ec] px-4 text-sm">
                <span className="font-medium text-[#142e24]">{row.name}</span>
                <span className="text-[#52655b]">{row.id}</span>
                <span className="text-[#142e24]">{naira(row.amount)}</span>
                <span className="text-[#142e24]">{row.adjustment}</span>
                <span>
                  <span className={`inline-flex h-[25px] items-center gap-1.5 rounded-[7px] px-2 text-xs font-medium ${tones[row.readiness]}`}>
                    <span className="size-1.5 rounded-full bg-current" />
                    {row.readiness}
                  </span>
                </span>
                <span>
                  {row.href ? (
                    <Link href={row.href} aria-label={`Open ${row.name}`} className="inline-flex size-6 items-center justify-center">
                      <img src="/icons/dash/row-chev.svg" alt="" className="h-3 w-3" />
                    </Link>
                  ) : null}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {reviewOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" className="absolute inset-0 bg-[#122019]/50" aria-label="Close dialog" onClick={() => setReviewOpen(false)} />
          <div role="dialog" aria-modal="true" aria-labelledby="cutoff-title" className="relative z-10 w-full max-w-[492px] rounded-2xl bg-white px-6 pt-6 pb-6">
            <span className="inline-flex size-9 items-center justify-center rounded-[10px] bg-[#e7f2e4]">
              <svg width="19" height="19" viewBox="0 0 19 19" fill="none" aria-hidden="true">
                <rect x="4" y="8.2" width="11" height="7.5" rx="1.6" stroke="#206A49" strokeWidth="1.5" />
                <path d="M6.4 8.2V6.1a3.1 3.1 0 0 1 6.2 0v2.1" stroke="#206A49" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <h2 id="cutoff-title" className="mt-3 text-2xl font-semibold text-[#142e24]">Freeze November payroll?</h2>
            <p className="mt-2 text-sm leading-5 text-[#52655b]">Freezing locks the settled deductions for 1–30 November 2026. Resolve outstanding items before you continue.</p>
            <div className="mt-4 flex items-center justify-between py-2">
              <span className="text-[13px] text-[#52655b]">Reconciliation</span>
              <span className="text-sm font-medium text-[#142e24]">{outstanding} items to review</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-[13px] text-[#52655b]">Settled deductions</span>
              <span className="text-sm font-medium text-[#142e24]">{naira(27000)}</span>
            </div>
            <div className="mt-2 h-px bg-[#dfe5dd]" />
            <div className="mt-3 flex justify-end gap-2">
              <button type="button" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-4 text-sm font-medium text-[#142e24]" onClick={() => setReviewOpen(false)}>
                Back to payroll
              </button>
              <button type="button" disabled className="inline-flex h-10 cursor-not-allowed items-center rounded-lg bg-[#f3f5f0] px-4 text-sm font-medium text-[#66776e]">
                Freeze cycle
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Card({ label, value, mint }: { label: string; value: string; mint?: boolean }) {
  return (
    <div className={`flex h-[90px] flex-col justify-center rounded-[11px] border border-[#dfe5dd] px-4 ${mint ? "bg-[#e7f2e4]" : "bg-[#f8f9f6]"}`}>
      <p className="text-[13px] font-medium text-[#52655b]">{label}</p>
      <p className="mt-1 text-[23px] leading-none font-semibold text-[#142e24]">{value}</p>
    </div>
  );
}

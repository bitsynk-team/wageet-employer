"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OutlineLink, RecordHeading } from "@/components/portal/records-ui";

const defaultRows = [
  ["Ada Okafor · EMP001", "12 Nov 2026", "₦10,000", "Salary accrual", "Daily accrual"],
  ["Tomi Adebayo · EMP002", "12 Nov 2026", "₦12,000", "Payroll sync", "Approved payroll"],
  ["Sam Adeyemi · EMP003", "6 Nov 2026", "₦6,000", "Manual uploads", "Spreadsheet"],
];

const weekdayRows = [
  ["Ada Okafor · EMP001", "12 Nov 2026", "₦14,285.71", "Salary accrual", "Daily accrual"],
  ["Tomi Adebayo · EMP002", "12 Nov 2026", "₦12,000", "Payroll sync", "Approved payroll"],
  ["Sam Adeyemi · EMP003", "6 Nov 2026", "₦6,000", "Manual uploads", "Spreadsheet"],
];

const salaryRows = [
  ["Ada Okafor · EMP001", "12 Nov 2026", "₦10,000", "Salary accrual", "Daily accrual"],
];

const matchedRows = [
  ["Ada Okafor · EMP001", "12 Nov 2026", "₦10,000", "Salary accrual", "Daily accrual"],
  ["Tomi Adebayo · EMP002", "12 Nov 2026", "₦12,000", "Payroll sync", "Approved payroll"],
  ["Fatima Yusuf · EMP005", "12 Nov 2026", "₦9,000", "Payroll sync", "Matched and posted"],
  ["Sam Adeyemi · EMP003", "6 Nov 2026", "₦6,000", "Manual uploads", "Spreadsheet"],
];

const uploadedRows = [
  ["Ada Okafor · EMP001", "12 Nov 2026", "₦10,000", "Salary accrual", "Daily accrual"],
  ["Tomi Adebayo · EMP002", "12 Nov 2026", "₦12,000", "Payroll sync", "Approved payroll"],
  ["Ngozi Eze · EMP004", "11 Nov 2026", "₦9,000", "Manual uploads", "Spreadsheet"],
  ["Sam Adeyemi · EMP003", "12 Nov 2026", "₦6,000", "Manual uploads", "Spreadsheet"],
  ["Sam Adeyemi · EMP003", "6 Nov 2026", "₦6,000", "Manual uploads", "Spreadsheet"],
];

export default function ConfirmedRecordsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading confirmed records…</p>}>
      <ConfirmedRecords />
    </Suspense>
  );
}

function ConfirmedRecords() {
  const params = useSearchParams();
  const [view, setView] = useState("default");
  useEffect(() => {
    if (params.get("basis") === "weekdays") setView("weekdays");
    else if (params.get("view") === "salary") setView("salary");
    else if (params.get("view") === "matched") setView("matched");
    else if (params.get("view") === "uploaded") setView("uploaded");
    else setView("default");
  }, [params]);
  const rows = view === "weekdays" ? weekdayRows : view === "salary" ? salaryRows : view === "matched" ? matchedRows : view === "uploaded" ? uploadedRows : defaultRows;
  return (
    <div className="px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <RecordHeading title="Confirmed work records" subtitle="Employee earnings from active sources. Dates are shown in Africa/Lagos time." />
        <OutlineLink href="/work-records">← Work records</OutlineLink>
      </div>
      <section className="mt-4 overflow-hidden rounded-[10px] border border-[#e3e7e5]">
        <h2 className="px-4 py-3 text-base font-medium text-[#09090b]">Recent confirmed records</h2>
        <div className="max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Employee", "Work date", "Earnings", "Source", "Result"].map((heading) => <th key={heading} className="px-4 py-2 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.join("-")} className="border-t border-[#f0f2f0]">
                  {row.map((cell) => <td key={cell} className="px-4 py-3">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end px-4 py-3">
          <Link href="/work-records/all" className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#09090b]">Earlier records & exports</Link>
        </div>
      </section>
    </div>
  );
}

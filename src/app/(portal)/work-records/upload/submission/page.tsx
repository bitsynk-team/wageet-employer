"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { RecordBanner, RecordChip, RecordHeading } from "@/components/portal/records-ui";

export default function SubmissionDetailsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading submission…</p>}>
      <Submission />
    </Suspense>
  );
}

function Submission() {
  const params = useSearchParams();
  const file = params.get("file");
  const operations = file === "operations";
  const correction = file === "correction";
  const meta = operations ? "Operations payroll.csv · Acme Foods Ltd · November 2026" : correction ? "November correction · Acme Foods Ltd · November 2026" : "November work records.xlsx · Acme Foods Ltd · November 2026";
  const summary = operations
    ? "3 records confirmed on 10 November. ₦35,250 added to employee earnings."
    : correction
      ? "1 record corrected on 9 November."
      : "2 records confirmed. ₦21,000 added to earnings. The duplicate was excluded.";
  const headings = operations ? ["Row", "Employee ID", "Work date", "Hours", "Earnings", "Validation", "Action"] : ["Employee", "Employee ID", "Work date", "Hours", "Earnings", "Outcome"];
  const rows = operations
    ? [
        ["2", "EMP001 · Ada", "10 Nov 2026", "8.0", "₦12,000", "Confirmed", "View record →", "/work-records/all?record=r3"],
        ["3", "EMP002 · Tomi", "10 Nov 2026", "7.5", "₦11,250", "Confirmed", "View record →", "/work-records/all?record=r4"],
        ["4", "EMP005 · Fatima", "10 Nov 2026", "8.0", "₦12,000", "Confirmed", "View record →", "/work-records/all?record=r5"],
      ]
    : correction
      ? [["Ngozi Eze", "EMP004", "9 Nov 2026", "6.0", "₦9,000", "Corrected", "/work-records/all?record=r6"]]
      : [
          ["Ada Okafor", "EMP001", "11 Nov 2026", "8.0", "₦12,000", "Confirmed"],
          ["Tomi Adebayo", "EMP002", "11 Nov 2026", "6.0", "₦9,000", "Confirmed"],
          ["Ada Okafor", "EMP001", "10 Nov 2026", "8.0", "₦12,000", "Excluded"],
        ];

  return (
    <div className="px-4 py-4">
      <RecordHeading title="Submission details" subtitle={meta} />
      <RecordBanner>{summary}</RecordBanner>
      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-[#e6e8e3] [&_th]:whitespace-nowrap">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
              {headings.map((heading) => <th key={heading} className="px-4 py-2 font-medium">{heading}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.join("-")} className="border-t border-[#f0f2f0]">
                {row.slice(0, headings.length).map((cell, index) => (
                  <td key={index} className="px-4 py-3">
                    {headings[index] === "Validation" || (headings[index] === "Outcome" && (cell === "Confirmed" || cell === "Corrected")) ? <RecordChip value={cell} /> : cell === "View record →" ? <Link href={row[7] ?? "/work-records/all"} className="font-medium text-[#1a6849]">View record →</Link> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Link href="/work-records/all?view=submissions" className="inline-flex h-10 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-sm">All submissions</Link>
        {operations ? null : <Link href="/work-records/all" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white">View all records</Link>}
      </div>
    </div>
  );
}

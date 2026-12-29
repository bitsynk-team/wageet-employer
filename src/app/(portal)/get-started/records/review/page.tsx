"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DateField } from "@/components/portal/date-field";
import { Modal } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";
import { cn } from "cn";

type ReviewRow = {
  name: string;
  email: string;
  amount: string;
  date: string;
  status: "Ready" | "Error";
};

const seedRows: ReviewRow[] = [
  { name: "Ada Okafor", email: "ada@acmefoods.com", amount: "₦12,000", date: "2 Nov 2026", status: "Ready" },
  { name: "Tomi Adebayo", email: "tomi@acmefoods.com", amount: "₦12,000", date: "2 Nov 2026", status: "Ready" },
  { name: "Ngozi Eze", email: "ngozi@acmefoods.com", amount: "₦45,000", date: "2 Nov 2026", status: "Ready" },
  { name: "Fatima Yusuf", email: "fatima@acmefoods.com", amount: "₦30,500", date: "Missing", status: "Error" },
  { name: "Ada Okafor", email: "ada@acmefoods.com", amount: "₦12,000", date: "3 Nov 2026", status: "Ready" },
  { name: "Tomi Adebayo", email: "tomi@acmefoods.com", amount: "₦12,000", date: "3 Nov 2026", status: "Ready" },
  { name: "Ngozi Eze", email: "ngozi@acmefoods.com", amount: "₦45,000", date: "3 Nov 2026", status: "Ready" },
  { name: "Fatima Yusuf", email: "fatima@acmefoods.com", amount: "₦30,500", date: "Missing", status: "Error" },
];

export default function SetupRecordsReviewPage() {
  return (
    <Suspense>
      <ReviewScreen />
    </Suspense>
  );
}

function ReviewScreen() {
  const params = useSearchParams();
  return <ReviewView key={params.toString()} />;
}

function ReviewView() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const validated = params.get("ready") === "1";
  const [rows, setRows] = useState<ReviewRow[]>(
    validated ? seedRows.map((row) => (row.status === "Error" ? { ...row, date: "2 Nov 2026", status: "Ready" } : row)) : seedRows,
  );
  const [filter, setFilter] = useState<"all" | "error" | "ready">("all");
  const [filterOpen, setFilterOpen] = useState(params.get("status") === "1");
  const [fixIndex, setFixIndex] = useState<number | null>(params.get("fix") === "1" ? 3 : null);
  const [fixDate, setFixDate] = useState("2 Nov 2026");
  const issues = rows.filter((row) => row.status === "Error").length;
  const visible = useMemo(() => {
    if (filter === "error") return rows.filter((row) => row.status === "Error");
    if (filter === "ready") return rows.filter((row) => row.status === "Ready");
    return rows;
  }, [filter, rows]);
  const filterLabel = filter === "error" ? "Needs correction" : filter === "ready" ? "Ready" : "All records";

  function applyFix() {
    if (fixIndex === null) return;
    setRows((current) => current.map((row, index) => (index === fixIndex ? { ...row, date: "2 Nov 2026", status: "Ready" } : row)));
    setFixIndex(null);
  }

  function submit() {
    if (issues) return;
    portal.markRecordsSubmitted();
    router.push("/get-started?section=earnings");
  }

  return (
    <div className="px-4 py-4">
      <h1 className="text-[22px] font-semibold text-[#0f2a1f]">Review spreadsheet</h1>
      <p className="mt-1.5 text-sm text-[#526459]">Check the work dates and confirmed earnings before submitting these records.</p>
      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-[#e7ebe4] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="bg-[#f6f7f4] text-xs text-[#71717a]">
              {["Name", "Email", "Confirmed earnings", "Work date", "Status", "Action"].map((heading) => (
                <th key={heading} className="px-4 py-3 font-medium">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => {
              const index = rows.indexOf(row);
              return (
                <tr key={`${row.email}-${row.date}-${index}`} className="border-t border-dashed border-[#e7ebe4]">
                  <td className="px-4 py-4 text-[#0f2a1f]">{row.name}</td>
                  <td className="px-4 py-4 text-[#0f2a1f]">{row.email}</td>
                  <td className="px-4 py-4 text-[#0f2a1f]">{row.amount}</td>
                  <td className={cn("px-4 py-4", row.date === "Missing" ? "text-[#a72131]" : "text-[#0f2a1f]")}>{row.date}</td>
                  <td className="px-4 py-4">
                    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded px-2 text-xs font-medium", row.status === "Ready" ? "bg-[#e7f6ee] text-[#17803d]" : "bg-[#fdecec] text-[#a72131]")}>
                      <span className="size-1.5 rounded-full bg-current" />
                      {row.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {row.status === "Error" ? (
                      <button type="button" className="text-xs font-medium text-[#a72131]" onClick={() => setFixIndex(index)}>• Fix date</button>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm text-[#526459]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <button type="button" className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#dce4de] px-3 text-sm text-[#0f2a1f]" aria-expanded={filterOpen} onClick={() => setFilterOpen((open) => !open)}>
                {filterLabel}
                <img src="/icons/setup/caret.svg" alt="" className="size-4" />
              </button>
              {filterOpen ? (
                <ul className="absolute z-20 mt-1 w-[168px] rounded-lg border border-[#dce4de] bg-white p-1 shadow-lg">
                  {([["all", "All records"], ["error", "Needs correction"], ["ready", "Ready"]] as const).map(([value, label]) => (
                    <li key={value}>
                      <button type="button" className="w-full rounded-md px-2.5 py-2 text-left text-sm hover:bg-[#f4f5ef]" onClick={() => { setFilter(value); setFilterOpen(false); }}>
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <span>{rows.length} records in file</span>
          </div>
          <span>Page 1 of 1</span>
        </div>
        <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row">
          {issues ? (
            <button type="button" className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0f2a1f] px-4 text-xs font-bold text-[#fffff4] sm:w-[164px]" onClick={() => setFilter("error")}>
              Review issues
            </button>
          ) : (
            <>
              <Link href="/get-started/records" className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#dce4de] bg-[#f8f8f8] text-xs font-medium text-[#0f2a1f] sm:w-[164px]">Back</Link>
              <button type="button" className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0f2a1f] px-4 text-xs font-bold text-[#fffff4] sm:w-[180px]" onClick={submit}>
                Submit work records
              </button>
            </>
          )}
        </div>
      </div>
      <Modal open={fixIndex !== null} title="Work date · Fatima Yusuf" onClose={() => setFixIndex(null)} sheet>
        <DateField className="h-12 w-full rounded-lg border border-[#dce4de] px-4 text-sm" format="medium" value={fixDate} onChange={setFixDate} />
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="h-10 rounded-lg border border-[#e4e4e7] px-4 text-sm" onClick={() => setFixIndex(null)}>Cancel</button>
          <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={applyFix}>Update</button>
        </div>
      </Modal>
    </div>
  );
}

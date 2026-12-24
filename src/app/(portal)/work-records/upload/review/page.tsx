"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RecordBanner, RecordChip, RecordDialog, RecordFieldSelect, RecordHeading } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function ReviewUploadPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading the spreadsheet…</p>}>
      <Review />
    </Suspense>
  );
}

function Review() {
  const params = useSearchParams();
  const past = params.get("period") === "past";
  const november = params.get("file") === "november";
  const amountFixed = params.get("fixed") === "amount";
  const novemberFixed = params.get("fixed") === "1" || params.get("fixed") === "row";
  const [fixOpen, setFixOpen] = useState(false);

  useEffect(() => {
    setFixOpen(params.get("fix") === "1");
  }, [params]);

  if (past) return <PastReview />;
  if (november) return <NovemberReview fixed={novemberFixed} fixOpen={fixOpen} onFix={() => setFixOpen(true)} onClose={() => setFixOpen(false)} />;
  return <AmountReview fixed={amountFixed} />;
}

function AmountReview({ fixed }: { fixed: boolean }) {
  const router = useRouter();
  const rows = [
    ["2", "Ngozi Eze · EMP004", "11 Nov 2026", "6.0", "₦9,000", "Ready"],
    ["3", "Sam Adeyemi · EMP003", "12 Nov 2026", "4.0", fixed ? "₦6,000" : "−₦6,000", fixed ? "Ready" : "Invalid amount"],
    ["4", "Ngozi Eze · EMP004", "6 Nov 2026", "4.0", "₦6,000", "Duplicate excluded"],
  ];
  return (
    <Screen
      title="Review spreadsheet"
      meta="Contract-work-November.xlsx · Acme Foods Ltd · 9–12 Nov 2026"
      summary={fixed ? "2 records ready • ₦15,000 to post. The duplicate is excluded." : "1 invalid amount needs review. An exact duplicate has been excluded."}
      tone="amber"
      headings={["Row", "Employee", "Work date", "Hours", "Earned amount", "Validation"]}
      rows={rows}
      cardTitle="File review"
      replaceHref="/work-records/upload"
      action={fixed ? { label: "Post 2 records", onClick: () => { router.push("/work-records?posted=amount"); } } : { label: "Fix row 3", href: "/work-records/upload/review/correct" }}
    />
  );
}

function NovemberReview({ fixed, fixOpen, onFix, onClose }: { fixed: boolean; fixOpen: boolean; onFix: () => void; onClose: () => void }) {
  const router = useRouter();
  const portal = usePortal();
  const rows = fixed
    ? [
        ["2", "EMP001 · Ada", "11 Nov 2026", "8.0", "₦12,000", "Ready", "—"],
        ["3", "EMP002 · Tomi", "11 Nov 2026", "6.0", "₦9,000", "Ready", "—"],
        ["4", "EMP001 · Ada", "10 Nov 2026", "8.0", "₦12,000", "Duplicate", "Already confirmed"],
      ]
    : [
        ["2", "EMP001 · Ada", "11 Nov 2026", "8.0", "₦12,000", "Ready", "—"],
        ["3", "EMP020", "11 Nov 2026", "6.0", "₦9,000", "Unmatched ID", "Fix row →"],
        ["4", "EMP001 · Ada", "10 Nov 2026", "8.0", "₦12,000", "Duplicate", "Already confirmed"],
      ];
  return (
    <>
      <Screen
        title="Review spreadsheet"
        meta="November work records.xlsx · Acme Foods Ltd · November 2026"
        summary={fixed ? "2 records ready. ₦21,000 will post. One duplicate is excluded." : "1 record needs a correction. 1 duplicate will be excluded."}
        tone={fixed ? "amber" : "red"}
        headings={["Row", "Employee ID", "Work date", "Hours", "Earnings", "Validation", "Action"]}
        rows={rows}
        onFixId={onFix}
        replaceHref="/work-records/upload"
        action={fixed ? { label: "Post 2 records", onClick: () => { portal.markRecordsSubmitted(); router.push("/work-records/upload/submission"); } } : { label: "Fix row 3", onClick: onFix }}
      />
      {fixOpen ? (
        <RecordDialog title="Correct spreadsheet row" subtitle="Row 3 · November work records.xlsx" onClose={onClose} wide>
          <p className="rounded-lg bg-[#fdebe8] px-3 py-2.5 text-sm text-[#b42318]">EMP020 does not match an employee at {portal.workspaceName}.</p>
          <label className="mt-4 block text-sm">
            <span className="mb-1.5 block font-medium text-[#162e25]">Replace employee ID</span>
            <RecordFieldSelect ariaLabel="Replace employee ID" value="EMP002 · Tomi Adebayo" options={["EMP002 · Tomi Adebayo", "EMP001 · Ada Okafor", "EMP005 · Fatima Yusuf"]} onChange={() => undefined} />
          </label>
          <dl className="mt-3 divide-y divide-[#eef1ee] rounded-xl border border-[#e4e4e7] px-4 text-sm">
            <Row label="Work date" value="11 Nov 2026" />
            <Row label="Hours / earnings" value="6.0 hours · ₦9,000" />
          </dl>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dce4de] px-4 text-sm" onClick={onClose}>Cancel</button>
            <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => router.push("/work-records/upload/review?file=november&fixed=1")}>Revalidate row</button>
          </div>
        </RecordDialog>
      ) : null}
    </>
  );
}

function PastReview() {
  const router = useRouter();
  const portal = usePortal();
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Review past-period spreadsheet" subtitle="October-backfill.xlsx · Posting to November 2026" />
      <RecordBanner>1 valid row. Its work date belongs to October and the earnings will post to November.</RecordBanner>
      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
              {["Employee", "Employee ID", "Work date", "Hours", "Earnings", "Status"].map((heading) => <th key={heading} className="px-3 py-2 font-medium">{heading}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-[#f0f2f0]">
              <td className="px-3 py-3 font-medium">Fatima Yusuf</td>
              <td className="px-3 py-3">EMP005</td>
              <td className="px-3 py-3">30 Oct 2026</td>
              <td className="px-3 py-3">2.0</td>
              <td className="px-3 py-3">₦3,000</td>
              <td className="px-3 py-3"><RecordChip value="Ready" /></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Link href="/work-records/upload/past" className="inline-flex h-10 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-sm">Replace file</Link>
        <button type="button" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => { portal.markRecordsSubmitted("past"); router.push("/work-records/all?posted=past"); }}>Post record</button>
      </div>
    </div>
  );
}

function Screen({ title, meta, summary, tone, headings, rows, onFixId, replaceHref, action, cardTitle }: { title: string; meta: string; summary: string; tone: "amber" | "red"; headings: string[]; rows: string[][]; onFixId?: () => void; replaceHref: string; action: { label: string; href?: string; onClick?: () => void }; cardTitle?: string }) {
  return (
    <div className="px-4 py-4">
      <RecordHeading title={title} subtitle={meta} />
      {cardTitle ? (
        <section className="mt-4 overflow-hidden rounded-2xl border border-[#e6e8e3]">
          <h2 className="px-4 pt-3 font-semibold text-[#0f2a1f]">{cardTitle}</h2>
          <div className="px-4"><RecordBanner tone={tone}>{summary}</RecordBanner></div>
          <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
                  {headings.map((heading) => <th key={heading} className="px-3 py-2 font-medium">{heading}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0] + row[1]} className="border-t border-[#f0f2f0]">
                    {row.map((cell, index) => (
                      <td key={index} className="px-3 py-3">
                        {headings[index] === "Validation" ? <RecordChip value={cell} /> : cell === "Fix row →" ? <button type="button" className="text-sm font-medium text-[#1a6849]" onClick={onFixId}>Fix row →</button> : cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex justify-end gap-2 px-4 pb-4">
            <Link href={replaceHref} className="inline-flex h-10 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-sm">Replace file</Link>
            {action.href ? <Link href={action.href} className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white">{action.label}</Link> : <button type="button" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={action.onClick}>{action.label}</button>}
          </div>
        </section>
      ) : (
        <>
      <RecordBanner tone={tone}>{summary}</RecordBanner>
      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead>
            <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
              {headings.map((heading) => <th key={heading} className="px-3 py-2 font-medium">{heading}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0] + row[1]} className="border-t border-[#f0f2f0]">
                {row.map((cell, index) => (
                  <td key={index} className="px-3 py-3">
                    {headings[index] === "Validation" ? <RecordChip value={cell} /> : cell === "Fix row →" ? <button type="button" className="text-sm font-medium text-[#1a6849]" onClick={onFixId}>Fix row →</button> : cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <Link href={replaceHref} className="inline-flex h-10 items-center rounded-lg border border-[#dce4de] bg-white px-4 text-sm">Replace file</Link>
        {action.href ? <Link href={action.href} className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white">{action.label}</Link> : <button type="button" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={action.onClick}>{action.label}</button>}
      </div>
        </>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <dt className="text-[#526459]">{label}</dt>
      <dd className="font-medium text-[#0f2a1f]">{value}</dd>
    </div>
  );
}

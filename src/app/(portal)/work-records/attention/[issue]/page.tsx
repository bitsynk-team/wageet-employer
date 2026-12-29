"use client";

import Link from "next/link";
import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordFieldSelect, RecordHeading, RecordLine, RecordNote, workRecordCode } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";
import { naira } from "@/lib/mock-data";

export default function AttentionPage() {
  const { issue } = useParams<{ issue: string }>();
  if (issue === "leave") return <LeaveReview />;
  if (issue === "match") return <MatchReview />;
  if (issue === "conflict") return <ConflictReview />;
  return <div className="p-6 text-sm">That review is not open. <Link href="/work-records" className="font-medium">Work records</Link></div>;
}

function LeaveReview() {
  const portal = usePortal();
  const router = useRouter();
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Review unpaid leave" subtitle="Salary accrual · Ada Okafor · EMP001" />
      <RecordCard>
        <h2 className="text-base font-semibold text-[#09090b]">12 November 2026</h2>
        <dl className="mt-2">
          <RecordLine label="Approved leave" value="One unpaid calendar day · HR record LV-021" />
          <RecordLine label="Already accrued for this date" value={naira(10000)} />
          <RecordLine label="Corrected daily earnings" value={naira(0)} />
          <RecordLine label="Adjustment to November" value="−₦10,000" />
          <RecordLine label="Earnings after correction" value={naira(110000)} />
        </dl>
        <RecordNote>The adjustment keeps the original accrual in the record history. Any settled excess is flagged for payroll review.</RecordNote>
        <RecordActions>
          <DarkButton onClick={() => { portal.resolveAttention("leave"); portal.notify("Leave adjustment applied."); router.push("/work-records?saved=1"); }}>Apply leave adjustment</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

function MatchReview() {
  const portal = usePortal();
  const router = useRouter();
  const employees = portal.employees.filter((person) => person.status !== "Invited");
  const options = employees.map((person) => `${person.name} · ${workRecordCode(person.id, person.code)}`);
  const [label, setLabel] = useState("Fatima Yusuf · EMP005");
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Match employee ID" subtitle="Payroll API · Row 4 · Work date 12 Nov 2026" />
      <RecordCard title="Unmatched employee">
        <dl className="mt-2">
          <RecordLine label="Source employee" value="Fatima Yusuf · EMP020" />
          <RecordLine label="Approved work" value={`6 hours · ${naira(9000)}`} />
          <RecordLine label="Reason held" value="EMP020 is not an employee ID in this organisation." />
        </dl>
        <label className="mt-4 block text-sm">
          <span className="mb-1 block font-medium text-[#09090b]">Matching employee at Acme Foods</span>
          <RecordFieldSelect ariaLabel="Matching employee" value={label} options={options} onChange={setLabel} />
        </label>
        <RecordNote tone="blue">Confirm this match for this record only. Fix the employee ID in the payroll source for future deliveries.</RecordNote>
        <RecordActions>
          <DarkButton onClick={() => {
            portal.resolveAttention("emp020");
            portal.notify(`EMP020 matched to ${label.split(" · ")[0]}.`);
            router.push("/work-records/held");
          }}>Confirm match and post</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

function ConflictReview() {
  const portal = usePortal();
  const router = useRouter();
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Compare work records" subtitle="Payroll API · Tomi Adebayo · EMP002 · 12 Nov 2026" />
      <RecordCard title="Changed earnings">
        <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain rounded-xl border border-[#eef0ea] [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Version", "Hours", "Earned amount"].map((heading) => <th key={heading} className="px-3 py-2 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-[#f0f2f0]"><td className="px-3 py-3">Already confirmed</td><td className="px-3 py-3">8.0</td><td className="px-3 py-3">{naira(12000)}</td></tr>
              <tr className="border-t border-[#f0f2f0]"><td className="px-3 py-3">Approved payroll update</td><td className="px-3 py-3">7.0</td><td className="px-3 py-3">{naira(10500)}</td></tr>
              <tr className="border-t border-[#f0f2f0]"><td className="px-3 py-3">Difference if accepted</td><td className="px-3 py-3" /><td className="px-3 py-3">−₦1,500</td></tr>
            </tbody>
          </table>
        </div>
        <RecordLine label="Reason supplied by payroll" value="Revised approved hours" />
        <RecordNote tone="blue">Apply only the difference. Keeping the current record dismisses this incoming change.</RecordNote>
        <RecordActions>
          <button type="button" className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm" onClick={() => { portal.resolveAttention("tomi"); portal.notify("Current record kept."); router.push("/work-records/held"); }}>Keep current record</button>
          <DarkButton onClick={() => { portal.resolveAttention("tomi"); portal.notify("Approved update applied. Difference −₦1,500."); router.push("/work-records/held"); }}>Apply −₦1,500</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

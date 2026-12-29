"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DateField } from "@/components/portal/date-field";
import { Modal } from "@/components/portal/ui";
import { SupportLine } from "@/components/portal/setup-ui";
import { usePortal } from "@/components/portal/store";
import type { InvitationResult } from "@/lib/types";
import { cn } from "cn";

const bankTone: Record<InvitationResult["bank"], string> = {
  Verified: "text-[#09090b]",
  Missing: "text-[#714a0d]",
  Incomplete: "text-[#714a0d]",
  "Verification failed": "text-[#a72131]",
};

const partialRows: InvitationResult[] = [
  { email: "ada@acmefoods.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Verified", row: 2 },
  { email: "tomi@example.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Missing", row: 3 },
  { email: "ngozi@example.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Incomplete", row: 4 },
  { email: "sam@example.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Verification failed", row: 5 },
  { email: "femi@example.com", start: "Missing", status: "Needs correction", bank: "Missing", row: 6 },
];

const completeRows: InvitationResult[] = [
  { email: "ada@acmefoods.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Verified", row: 2 },
  { email: "tomi@example.com", start: "02 Nov 2026", status: "Invite Sent", bank: "Verified", row: 3 },
];

const correctedRows: InvitationResult[] = partialRows.map((row) =>
  row.email === "femi@example.com" ? { ...row, start: "02 Nov 2026", status: "Invite Sent" } : row,
);

export default function InvitationResultsPage() {
  return (
    <Suspense>
      <InvitationResultsScreen />
    </Suspense>
  );
}

function InvitationResultsScreen() {
  const params = useSearchParams();
  return <InvitationResultsView key={params.toString()} />;
}

function InvitationResultsView() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const demo = params.get("demo");
  const review = demo === "correct" || demo === "corrected";
  const fallback = demo === "complete" ? completeRows : demo === "corrected" ? correctedRows : demo === "partial" || demo === "correct" ? partialRows : [];
  const source = portal.invitationResults.length ? portal.invitationResults : fallback;
  const [rows, setRows] = useState(source);
  const [fixOpen, setFixOpen] = useState(demo === "correct");
  const [start, setStart] = useState("02/11/2026");
  const ready = rows.every((row) => row.status !== "Needs correction" && row.start !== "Missing");

  const shown = useMemo(() => rows, [rows]);

  function updateRow() {
    const next = rows.map((row) => (row.email === "femi@example.com" ? { ...row, start: "02 Nov 2026", status: "Invite Sent" as const } : row));
    setRows(next);
    portal.saveInvitationResults(next);
    setFixOpen(false);
    router.replace("/get-started/employees/results?demo=corrected");
  }

  function sendInvitations() {
    portal.saveInvitationResults(rows);
    router.push("/get-started/employees/results?demo=partial");
  }

  if (review) {
    return (
      <div className="px-4 py-4">
        <h1 className="text-[22px] font-semibold text-[#0f2a1f]">Review spreadsheet</h1>
        <p className="mt-1.5 text-sm text-[#526459]">Check who can be invited and which bank accounts need attention.</p>
        <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-[#e7ebe4] bg-white [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="bg-[#f6f6f6] text-xs text-[#52525c]">
                {["Invitation email", "Start date", "Invite Status", "Bank details", "Row", "Action"].map((heading) => (
                  <th key={heading} className={cn("px-4 py-3 font-normal", heading === "Invitation email" ? "text-left" : "text-center")}>{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => {
                const needsFix = row.status === "Needs correction" || row.start === "Missing";
                const correctedFemi = demo === "corrected" && row.email === "femi@example.com";
                return (
                  <tr key={`${row.row}-${row.email}`} className="border-t border-dashed border-[#e7ebe4]">
                    <td className="px-4 py-4 text-[#09090b]">{row.email}</td>
                    <td className={cn("px-4 py-4 text-center", needsFix ? "text-[#a72131]" : correctedFemi ? "text-[#b58105]" : "text-[#09090b]")}>{row.start}</td>
                    <td className="px-4 py-4 text-center">
                      {needsFix ? (
                        <span className="text-[#09090b]">-</span>
                      ) : correctedFemi ? (
                        <span className="text-xs font-medium text-[#17803d]">Ready to invite</span>
                      ) : (
                        <span className="inline-flex h-6 items-center gap-1.5 rounded px-2 text-xs font-medium bg-[#e7f6ee] text-[#17803d]">
                          <span className="size-1.5 rounded-full bg-current" />
                          Ready to invite
                        </span>
                      )}
                    </td>
                    <td className={cn("px-4 py-4 text-center", needsFix || correctedFemi ? "text-[#b58105]" : bankTone[row.bank])}>{row.bank}</td>
                    <td className={cn("px-4 py-4 text-center", needsFix || correctedFemi ? "text-[#b58105]" : "text-[#09090b]")}>{row.row}</td>
                    <td className="px-4 py-4 text-center">
                      {needsFix ? (
                        <button type="button" className="text-xs font-medium text-[#b58105]" onClick={() => setFixOpen(true)}>Fix row</button>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="px-4 pt-2 pb-4">
            {demo === "corrected" || ready ? (
              <button type="button" className="inline-flex h-11 items-center rounded-lg bg-[#e7e9e9] px-4 text-xs font-medium text-[#8a938c]" onClick={sendInvitations}>
                Send {rows.length} invitations
              </button>
            ) : (
              <Link href="/get-started/employees?mode=sheet" className="inline-flex h-11 items-center rounded-lg border border-[#dce4de] bg-[#f8f8f8] px-4 text-xs font-medium text-[#0f2a1f]">
                Replace file
              </Link>
            )}
            <SupportLine align="left" />
          </div>
        </div>
        <Modal open={fixOpen} title="Employment start date *" onClose={() => setFixOpen(false)} sheet>
          <DateField className="h-12 w-full rounded-lg border border-[#dce4de] px-4 text-sm" format="dmy" value={start} onChange={setStart} />
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#e4e4e7] px-4 text-sm" onClick={() => setFixOpen(false)}>Cancel</button>
            <button type="button" className="h-10 rounded-lg bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={updateRow}>Update Row</button>
          </div>
        </Modal>
      </div>
    );
  }

  return (
    <div className="px-4 py-4">
      <h1 className="text-lg font-medium text-[#09090b]">Invitation results</h1>
      <p className="mt-1 text-sm text-[#71717b]">{shown.length ? "Invite and manage your employees" : "No invitations have been sent yet."}</p>
      <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap rounded-2xl border border-[#e7ebe4] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="bg-[#f6f6f6] text-xs text-[#52525c]">
              {["Invitation email", "Start date", "Invite Status", "Bank details", "Row", "Action"].map((heading) => (
                <th key={heading} className={cn("px-4 py-3 font-normal", heading === "Invitation email" ? "text-left" : "text-center")}>{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#526459]">Send invitations to see them here.</td>
              </tr>
            ) : shown.map((row) => (
              <tr key={`${row.row}-${row.email}`} className="border-t border-dashed border-[#e7ebe4]">
                <td className="px-4 py-4 text-[#09090b]">{row.email}</td>
                <td className="px-4 py-4 text-center text-[#09090b]">{row.start}</td>
                <td className="px-4 py-4 text-center">
                  <span className={cn("inline-flex h-6 items-center gap-1.5 rounded px-2 text-xs font-medium", row.status === "Needs correction" ? "bg-[#fdecec] text-[#a72131]" : "bg-[#fdf3e2] text-[#b58330]")}>
                    <span className="size-1.5 rounded-full bg-current" />
                    {row.status}
                  </span>
                </td>
                <td className={cn("px-4 py-4 text-center", bankTone[row.bank])}>{row.bank}</td>
                <td className="px-4 py-4 text-center text-[#09090b]">{row.row}</td>
                <td className="px-4 py-4 text-center text-[#09090b]">-</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex flex-col gap-3 px-4 pt-2 pb-4 sm:flex-row">
          <Link href="/get-started?section=employees" className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[#dce4de] bg-[#f8f8f8] text-xs font-medium text-[#0f2a1f] sm:w-[180px]">Close</Link>
          <Link href="/get-started/banks" className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0f2a1f] px-3 text-xs font-bold text-[#fffff4] sm:w-[180px]">Review Account Details</Link>
        </div>
        <div className="px-4 pb-4">
          <SupportLine align="left" />
        </div>
      </div>
    </div>
  );
}

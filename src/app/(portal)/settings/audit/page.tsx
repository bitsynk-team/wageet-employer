"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SettingsSelect } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";
import { auditActions, auditAdmins, auditDates, auditEvents } from "@/lib/audit-events";

export default function AuditLogPage() {
  const portal = usePortal();
  const params = useSearchParams();
  const [action, setAction] = useState("All actions");
  const [admin, setAdmin] = useState("All administrators");
  const [date, setDate] = useState("All dates");
  const emailChanged = portal.profile.email.toLowerCase() === "shai@acmefoods.com" || params.get("email") === "1";

  useEffect(() => {
    setAction(params.get("action") || "All actions");
    setAdmin(params.get("admin") || "All administrators");
    setDate(params.get("date") || "All dates");
  }, [params]);

  const rows = useMemo(() => {
    const unfiltered = action === "All actions" && admin === "All administrators" && date === "All dates";
    return auditEvents.filter((item) => {
      if (unfiltered) return ["role-assignment", "export-snapshot", "employment-status"].includes(item.id) || (emailChanged && item.id === "sign-in-email");
      if (action !== "All actions" && item.action !== action) return false;
      if (admin !== "All administrators" && item.admin !== admin) return false;
      if (date === "6 Nov" && !item.at.startsWith("6 Nov")) return false;
      if (date === "This session" && !item.session) return false;
      return true;
    });
  }, [action, admin, date, emailChanged]);

  return (
    <div className="px-4 py-6 sm:px-7">
      <h1 className="text-[29px] font-semibold tracking-[-0.4px] text-[#142e24]">Audit log</h1>
      <p className="mt-1 text-[15px] text-[#52665b]">See who changed workplace settings and when the change was recorded.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <SettingsSelect ariaLabel="Filter by action" value={action} options={auditActions} onChange={setAction} />
        <SettingsSelect ariaLabel="Filter by administrator" value={admin} options={auditAdmins} onChange={setAdmin} />
        <SettingsSelect ariaLabel="Filter by date" value={date} options={auditDates} onChange={setDate} />
        <button type="button" className="inline-flex h-10 items-center rounded-lg border border-[#dfe5dd] bg-white px-3.5 text-sm font-medium text-[#142e24]" onClick={() => { setAction("All actions"); setAdmin("All administrators"); setDate("All dates"); }}>Clear filters</button>
      </div>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-[#52665b]">No matching events. Clear a filter to see recorded workspace actions.</p>
      ) : (
        <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain rounded-[11px] border border-[#dfe5dd]">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="bg-[#f3f5f0] text-xs font-medium text-[#52655b]">
                {["Action", "Administrator", "Resource", "Recorded at", "Outcome", ""].map((heading) => <th key={heading || "open"} className="px-4 py-2.5 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-[#e9ede8]">
                  <td className="px-4 py-4 font-medium text-[#142e24]"><Link href={`/settings/audit/${row.id}`}>{row.action}</Link></td>
                  <td className="px-4 py-4 text-[#52655b]">{row.admin}</td>
                  <td className="px-4 py-4 text-[#52655b]">{row.resource}</td>
                  <td className="px-4 py-4 text-[#52655b]">{row.at}</td>
                  <td className="px-4 py-4">
                    <span className="inline-flex h-[25px] items-center gap-1.5 rounded-[7px] bg-[#e7f2e4] px-2 text-xs font-medium text-[#206a49]">
                      <span className="size-1.5 rounded-[3px] bg-[#206a49]" />
                      {row.outcome}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <Link href={`/settings/audit/${row.id}`} aria-label={`View ${row.action}`}>
                      <img src="/icons/settings/chev.svg" alt="" className="size-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

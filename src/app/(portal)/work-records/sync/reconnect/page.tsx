"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordHeading, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function ReconnectPayrollPage() {
  const portal = usePortal();
  const router = useRouter();
  const [token, setToken] = useState("");
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Reconnect payroll" subtitle="Payroll API · Hourly staff" />
      <RecordCard title="Update credential">
        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium">Source endpoint</span>
          <input readOnly value="https://payroll.example/approved" className="h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3" />
        </label>
        <label className="mt-3 block text-sm">
          <span className="mb-1 block font-medium">Replacement access token</span>
          <input type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="••••••••••••••••" className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3" />
        </label>
        <RecordNote tone="blue">Retry uses the original delivery reference to avoid posting the same earnings twice.</RecordNote>
        <RecordActions>
          <button type="button" className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm" onClick={() => router.push("/work-records/sync/overdue")}>Cancel</button>
          <DarkButton onClick={() => { portal.notify("Payroll source reconnected."); router.push("/work-records/sync"); }}>Test and retry</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

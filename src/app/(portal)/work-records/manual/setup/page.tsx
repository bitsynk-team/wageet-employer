"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordFieldSelect, RecordHeading, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function ManualUploadSetupPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading upload schedule…</p>}>
      <ManualUploadSetup />
    </Suspense>
  );
}

function ManualUploadSetup() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const [frequency, setFrequency] = useState("Weekly");
  const [day, setDay] = useState("Friday");
  useEffect(() => {
    const adhoc = params.get("frequency") === "adhoc";
    setFrequency(adhoc ? "As needed" : "Weekly");
    setDay(adhoc ? "No fixed day" : "Friday");
  }, [params]);
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Set up manual uploads" subtitle="Use the schedule your payroll team already works to." />
      <RecordCard title="Configuration">
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Employee group</span>
            <input readOnly value="Contract staff" className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Upload frequency</span>
            <RecordFieldSelect ariaLabel="Upload frequency" value={frequency} options={["Weekly", "As needed"]} onChange={(value) => { setFrequency(value); setDay(value === "As needed" ? "No fixed day" : "Friday"); }} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Usual upload day</span>
            <RecordFieldSelect ariaLabel="Usual upload day" value={day} options={frequency === "As needed" ? ["No fixed day"] : ["Friday", "Monday", "Wednesday"]} onChange={setDay} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Timezone</span>
            <input readOnly value="Africa/Lagos · WAT" className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
          </label>
        </div>
        <RecordNote tone="blue">Wageet shows the last confirmed work date until the next file is reviewed. One file can cover many employees and dates.</RecordNote>
        <RecordActions>
          <DarkButton onClick={() => { portal.notify("Upload schedule saved."); router.push("/work-records/manual"); }}>Save upload schedule</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

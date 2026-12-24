"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordFieldSelect, RecordHeading, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function ConnectPayrollPage() {
  const portal = usePortal();
  const router = useRouter();
  const [cadence, setCadence] = useState("Daily · 08:00 WAT");
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Connect payroll" subtitle="Choose the approved records to import and when Wageet should expect them." />
      <RecordCard title="Configuration">
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Field label="Source name" value="Payroll API" />
          <Field label="Connection method" value="API · secure token" />
          <Field label="Payroll endpoint" value="https://payroll.example/approved" />
          <Field label="Access token" value="••••••••••••••••" />
          <Field label="Employee group" value="Hourly staff" />
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Expected delivery</span>
            <RecordFieldSelect ariaLabel="Expected delivery" value={cadence} options={["Daily · 08:00 WAT", "Weekly · Friday, 08:00 WAT"]} onChange={setCadence} />
          </label>
        </div>
        <RecordNote tone="blue">Map the Wageet employee ID, work date, approved hours and earned amount. Unapproved rows stay out of earnings.</RecordNote>
        <RecordActions>
          <DarkButton onClick={() => { portal.notify(`Payroll schedule set to ${cadence}.`); router.push("/work-records/sync"); }}>Connect payroll</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium">{label}</span>
      <input readOnly value={value} className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
    </label>
  );
}

"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordFieldSelect, RecordHeading, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function SalarySetupPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading salary setup…</p>}>
      <SalarySetup />
    </Suspense>
  );
}

function SalarySetup() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const [employee, setEmployee] = useState("Ada Okafor · EMP001");
  const [basis, setBasis] = useState("Calendar days");
  const [salary, setSalary] = useState("300,000");
  useEffect(() => { setBasis(params.get("basis") === "weekdays" ? "Scheduled weekdays" : "Calendar days"); }, [params]);
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Set up salary accrual" subtitle="Set the salary basis once. Wageet will calculate the earned amount on schedule." />
      <RecordCard title="Configuration">
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Employee</span>
            <RecordFieldSelect ariaLabel="Employee" value={employee} options={["Ada Okafor · EMP001", "Tomi Adebayo · EMP002"]} onChange={(value) => { setEmployee(value); if (value.startsWith("Tomi")) router.push("/work-records/salary/assigned"); }} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Pay cycle</span>
            <input readOnly value="Monthly · 1–30 November" className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Monthly salary (NGN)</span>
            <input className="h-9 w-full rounded-[7px] border border-[#dfe5dd] px-3" value={salary} onChange={(event) => { const digits = event.target.value.replace(/\D/g, ""); setSalary(digits ? Number(digits).toLocaleString("en-NG") : ""); }} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Accrual basis</span>
            <RecordFieldSelect ariaLabel="Accrual basis" value={basis} options={["Calendar days", "Scheduled weekdays"]} onChange={setBasis} />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Effective from</span>
            <input readOnly value="1 Nov 2026" className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block font-medium">Calculation time</span>
            <input readOnly value="00:05 WAT · previous completed day" className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white px-3" />
          </label>
        </div>
        <RecordNote tone="blue">{basis === "Scheduled weekdays" ? "₦300,000 across 21 scheduled weekdays earns about ₦14,285.71 per completed weekday. Employees’ withdrawal limits still apply." : "For this example, ₦300,000 over 30 calendar days earns ₦10,000 per completed day. Employees’ withdrawal limits still apply."}</RecordNote>
        <RecordActions>
          <DarkButton onClick={() => { portal.notify("Salary accrual started."); router.push(basis === "Scheduled weekdays" ? "/work-records/salary?basis=weekdays" : "/work-records/salary"); }}>Start accrual</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

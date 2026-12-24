"use client";

import { useRouter } from "next/navigation";
import { DarkButton, RecordActions, RecordCard, RecordHeading, RecordLine, RecordNote } from "@/components/portal/records-ui";

export default function AssignedEmployeePage() {
  const router = useRouter();
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Employee already assigned" subtitle="Tomi Adebayo · EMP002" />
      <RecordCard title="Source overlap">
        <RecordNote>Payroll sync already supplies Tomi’s earnings for November. An overlapping salary rule would count the same pay twice.</RecordNote>
        <dl className="mt-2">
          <RecordLine label="Existing assignment" value="Hourly staff · Payroll API" />
          <RecordLine label="Requested start" value="1 Nov 2026" />
          <RecordLine label="Result" value="Salary accrual has not been activated for Tomi." />
        </dl>
        <RecordActions>
          <DarkButton onClick={() => router.push("/work-records/salary/setup")}>Choose another employee</DarkButton>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

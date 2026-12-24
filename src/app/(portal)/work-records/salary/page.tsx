"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { OutlineLink, RecordActions, RecordCard, RecordHeading, RecordLine, RecordNote } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";

export default function SalaryAccrualPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading salary accrual…</p>}>
      <SalaryAccrual />
    </Suspense>
  );
}

function SalaryAccrual() {
  const portal = usePortal();
  const params = useSearchParams();
  const [weekdays, setWeekdays] = useState(false);
  useEffect(() => { setWeekdays(params.get("basis") === "weekdays"); }, [params]);
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Salary accrual" subtitle={`Fixed salaries · ${portal.workspaceName}`} />
      <RecordCard title="Accrual schedule">
        <dl className="mt-2">
          <RecordLine label="Employee" value="Ada Okafor · EMP001" />
          <RecordLine label="Monthly salary" value="₦300,000" />
          <RecordLine label="Earnings confirmed through" value="12 Nov 2026" />
          <RecordLine label="November earnings" value={weekdays ? "₦128,571.43" : "₦120,000"} />
          <RecordLine label="Accrual basis" value={weekdays ? "Scheduled weekdays" : "Calendar days"} />
          <RecordLine label="Next calculation" value="14 Nov · 00:05 WAT" />
        </dl>
        <RecordNote tone="blue">Salary changes, unpaid leave and exits can be reviewed against the affected work dates.</RecordNote>
        <RecordActions>
          <OutlineLink href="/work-records">Work records</OutlineLink>
          <OutlineLink href="/work-records/attention/leave">Review adjustment</OutlineLink>
          <Link href="/work-records/salary/setup" className="inline-flex h-10 items-center rounded-lg bg-[#0f2a1f] px-4 text-sm font-bold text-[#fffff4]">Edit setup</Link>
        </RecordActions>
      </RecordCard>
    </div>
  );
}

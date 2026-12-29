"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RecordHeading, RecordNote } from "@/components/portal/records-ui";

export default function CorrectAmountPage() {
  const router = useRouter();
  const [amount, setAmount] = useState("6000");
  return (
    <div className="px-4 py-4">
      <RecordHeading title="Correct row 3" subtitle="Sam Adeyemi · EMP003 · Contract staff" />
      <section className="mt-4 max-w-3xl rounded-[10px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-semibold text-[#09090b]">Invalid earned amount</h2>
        <RecordNote tone="red">An earnings record cannot be negative. Use the approved amount from payroll.</RecordNote>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#09090b]">Work date</span>
            <input readOnly value="12 Nov 2026" className="h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3" />
          </label>
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-[#09090b]">Confirmed hours</span>
            <input readOnly value="4.0" className="h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3" />
          </label>
        </div>
        <label className="mt-4 block text-sm">
          <span className="mb-1.5 block font-medium text-[#09090b]">Corrected amount (NGN)</span>
          <input className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3 outline-none" inputMode="numeric" value={amount ? Number(amount).toLocaleString("en-NG") : ""} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} />
        </label>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm" onClick={() => router.push("/work-records/upload/review")}>Cancel</button>
          <button type="button" className="inline-flex h-9 items-center rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => router.push("/work-records/upload/review?fixed=amount")}>Revalidate row</button>
        </div>
      </section>
    </div>
  );
}

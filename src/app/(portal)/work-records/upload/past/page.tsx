"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { RecordHeading, RecordIcon, RecordNote } from "@/components/portal/records-ui";

export default function PastUploadPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  function onFile(file: File | undefined) {
    if (!file) return;
    if (!/\.(csv|xlsx)$/i.test(file.name)) return;
    router.push("/work-records/upload/review?period=past");
  }

  return (
    <div className="px-4 py-4">
      <RecordHeading title="Upload past-period records" subtitle="Keep the original work dates when submitting a previous payroll period." />
      <section className="mt-4 max-w-[760px] rounded-[10px] border border-[#e3e7e5] bg-[#f7f8f6] p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="font-medium text-[#09090b]">Original payroll period</span>
            <input readOnly value="October 2026 · Frozen" className="mt-1.5 h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3 text-sm text-[#09090b]" />
          </label>
          <label className="block text-sm">
            <span className="font-medium text-[#09090b]">Posting period</span>
            <input readOnly value="November 2026 · Open" className="mt-1.5 h-11 w-full rounded-lg border border-[#e3e7e5] bg-white px-3 text-sm text-[#09090b]" />
          </label>
        </div>
        <RecordNote>The frozen October snapshot is preserved. Confirmed records post to the open November cycle.</RecordNote>
        <div
          className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-[#d5ddd6] bg-white px-4 py-6 text-center"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => { event.preventDefault(); onFile(event.dataTransfer.files?.[0]); }}
        >
          <RecordIcon name="upload-lg" className="size-6" />
          <p className="mt-2 text-sm font-semibold text-[#09090b]">Upload a CSV or Excel file</p>
          <p className="mt-0.5 text-xs text-[#646a6b]">Include the original work date for each employee.</p>
          <button type="button" className="mt-3 inline-flex h-9 items-center rounded-lg border border-[#e3e7e5] bg-white px-4 text-sm text-[#09090b]" onClick={() => fileRef.current?.click()}>Choose file</button>
          <input ref={fileRef} type="file" accept=".csv,.xlsx" className="sr-only" onChange={(event) => onFile(event.target.files?.[0])} />
        </div>
      </section>
    </div>
  );
}

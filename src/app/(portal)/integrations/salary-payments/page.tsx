"use client";

import { salaryPeople } from "@/lib/salary-data";
import { usePortal } from "@/components/portal/store";

export default function SalaryPaymentSetupPage() {
  const portal = usePortal();
  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold text-[#09090b]">Salary payments by Wageet</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Choose how to send approved net pay after tax, pension and other deductions.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex size-[42px] items-center justify-center rounded-[11px] bg-[#e1f4ef]">
              <img src="/icons/int/api.svg" alt="" className="size-[22px]" />
            </span>
            <StatusChip label="Connected" tone="green" />
          </div>
          <h2 className="mt-3 text-[18px] font-medium text-[#09090b]">Payroll API</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Import approved net pay from Acme payroll. Payroll IDs match each amount to an employee.</p>
          <button type="button" className="mt-4 flex h-9 w-full items-center justify-center rounded-lg border border-[#dfe5df] bg-white text-sm font-medium text-[#162e25]" onClick={() => portal.saveSalarySetup({ source: "api" })}>Use payroll API</button>
        </article>
        <article className="rounded-[12px] border border-[#e3e7e5] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex size-[42px] items-center justify-center rounded-[11px] bg-[#fff4e5]">
              <img src="/icons/int/sheet.svg" alt="" className="size-[22px]" />
            </span>
            <StatusChip label="Available" tone="muted" />
          </div>
          <h2 className="mt-3 text-[18px] font-medium text-[#09090b]">Excel or CSV</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Upload approved net pay at payroll close. Use one row for each employee and include their payroll ID.</p>
          <button type="button" className="mt-4 flex h-9 w-full items-center justify-center rounded-lg border border-[#dfe5df] bg-white text-sm font-medium text-[#162e25]" onClick={() => portal.saveSalarySetup({ source: "file" })}>Use a spreadsheet</button>
        </article>
      </div>
      <section className="mt-4 rounded-[10px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-medium text-[#09090b]">Employee matching</h2>
        <p className="mt-1 text-sm text-[#646a6b]">Your payroll IDs link each salary to the right employee at Acme Foods Ltd.</p>
        <div className="mt-3 max-w-full overflow-x-auto rounded-[11px] border border-[#dfe5dd]">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="bg-[#f6f6f6] text-xs text-[#4e6358]">
                {["Employee", "Wageet ID", "Payroll ID", "Status"].map((heading) => <th key={heading} className="px-4 py-2.5 font-medium">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {salaryPeople.map((person) => (
                <tr key={person.payrollId} className="border-t border-dashed border-[#dfe5df]">
                  <td className="px-4 py-3.5 font-medium text-[#162e25]">{person.name}</td>
                  <td className="px-4 py-3.5 text-[#4e6358]">{person.wageetId}</td>
                  <td className="px-4 py-3.5 text-[#4e6358]">{person.payrollId}</td>
                  <td className="px-4 py-3.5"><StatusChip label="Matched" tone="green" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function StatusChip({ label, tone }: { label: string; tone: "green" | "muted" }) {
  return (
    <span className={`inline-flex h-[22px] items-center gap-[5px] rounded px-[7px] text-[12px] font-medium ${tone === "green" ? "bg-[#e1f4ef] text-[#236355]" : "bg-[#f6f7f7] text-[#646a6b]"}`}>
      <span className={`size-[5px] rounded-[3px] ${tone === "green" ? "bg-[#236355]" : "bg-[#646a6b]"}`} />
      {label}
    </span>
  );
}

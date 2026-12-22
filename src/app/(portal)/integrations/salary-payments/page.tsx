"use client";

import Link from "next/link";
import { salaryPeople } from "@/lib/salary-data";
import { usePortal } from "@/components/portal/store";

export default function SalaryPaymentSetupPage() {
  const portal = usePortal();
  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[26px] font-semibold text-[#162e25]">Salary payments by Wageet</h1>
      <p className="mt-1 text-sm text-[#4e6358]">Choose how to send approved net pay after tax, pension and other deductions.</p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <article className="rounded-2xl border border-[#e4e4e7] p-4">
          <h2 className="font-semibold text-[#162e25]">Payroll API</h2>
          <p className="mt-1 text-sm text-[#4e6358]">Import approved net pay from Acme payroll. Payroll IDs match each amount to an employee.</p>
          <button type="button" className="mt-4 h-10 rounded-lg bg-[#153a2b] px-3 text-sm font-medium text-white" onClick={() => portal.saveSalarySetup({ source: "api" })}>Use payroll API</button>
        </article>
        <article className="rounded-2xl border border-[#e4e4e7] p-4">
          <h2 className="font-semibold text-[#162e25]">Excel or CSV</h2>
          <p className="mt-1 text-sm text-[#4e6358]">Upload approved net pay at payroll close. Use one row for each employee and include their payroll ID.</p>
          <button type="button" className="mt-4 h-10 rounded-lg border border-[#dfe5dd] px-3 text-sm font-medium" onClick={() => portal.saveSalarySetup({ source: "file" })}>Use a spreadsheet</button>
        </article>
      </div>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-[#e4e4e7]">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead><tr className="bg-[#f3f5f0] text-xs text-[#52655b]">{["Employee", "Wageet ID", "Payroll ID", "Status"].map((heading) => <th key={heading} className="px-4 py-3 font-medium">{heading}</th>)}</tr></thead>
          <tbody>
            {salaryPeople.map((person) => (
              <tr key={person.payrollId} className="border-t border-[#eef1ec]">
                <td className="px-4 py-3 font-medium">{person.name}</td>
                <td className="px-4 py-3">{person.wageetId}</td>
                <td className="px-4 py-3">{person.payrollId}</td>
                <td className="px-4 py-3">Matched</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Link href="/settings/payroll/payments" className="mt-4 inline-flex text-sm font-medium text-[#1a6849]">View payment settings</Link>
    </div>
  );
}

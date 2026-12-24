"use client";

import Link from "next/link";
import { SourceMark, addHint, sourceHref } from "@/components/portal/integrations-ui";
import { usePortal } from "@/components/portal/store";

export default function AddIntegrationPage() {
  const portal = usePortal();
  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[24px] font-semibold tracking-[-0.4px] text-[#09090b]">Add integration</h1>
      <p className="mt-1 text-sm text-[#646a6b]">Connect work records or manage how you pay salaries.</p>
      <section className="mt-5 rounded-[12px] border border-[#e3e7e5] bg-white p-5">
        <h2 className="text-base font-medium text-[#09090b]">Work record sources</h2>
        <div className="mt-3 space-y-3">
          {portal.integrations.map((item) => (
            <Link key={item.id} href={sourceHref(item)} className="flex items-center gap-3 rounded-[12px] border border-[#e3e7e5] p-3 hover:bg-[#f8f8f8]">
              <SourceMark id={item.id} size="lg" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-[#09090b]">{item.name}</span>
                <span className="block text-sm text-[#646a6b]">{addHint(item)}</span>
              </span>
              <img src="/icons/caret.svg" alt="" className="size-3 -rotate-90" />
            </Link>
          ))}
        </div>
      </section>
      <article className="mt-4 flex min-h-[88px] items-center gap-3 rounded-[12px] border border-[#dfe5df] bg-white px-4">
        <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#fff4e5]">
          <img src="/icons/int/sheet.svg" alt="" className="size-[22px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-medium text-[#09090b]">Payroll deductions</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Send withdrawals by API or file when your organisation pays salaries.</p>
        </div>
        <Link href="/integrations/payroll-deductions" className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#dfe5df] px-4 text-sm font-medium text-[#162e25]">View deductions</Link>
      </article>
      <article className="mt-3 flex min-h-[88px] items-center gap-3 rounded-[12px] border border-[#dfe5df] bg-white px-4">
        <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[11px] bg-[#e1f4ef]">
          <img src="/icons/int/bank.svg" alt="" className="size-[22px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-medium text-[#09090b]">Salary payments by Wageet</h2>
          <p className="mt-1 text-sm text-[#646a6b]">Share approved net pay by API or spreadsheet. Wageet pays the balance.</p>
        </div>
        <Link href="/integrations/salary-payments" className="inline-flex h-9 shrink-0 items-center rounded-lg border border-[#dfe5df] px-4 text-sm font-medium text-[#162e25]">Payment setup</Link>
      </article>
    </div>
  );
}

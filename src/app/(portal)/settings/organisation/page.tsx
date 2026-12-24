"use client";

import Link from "next/link";
import { SettingsFrame, SettingsPanel } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";

export default function OrganisationSettingsPage() {
  const portal = usePortal();
  const org = portal.organisation;
  return (
    <SettingsFrame description="Manage the workplace identity, time zone and contact your employees see." aside={
      <aside className="rounded-[12px] border border-[#dce4dd] bg-[#f5f7f3] p-4">
        <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#fff0e7]">
          <img src="/icons/settings/org-aside.svg" alt="" className="size-4" />
        </span>
        <h2 className="mt-2 text-base font-semibold text-[#142e24]">Employee workspace</h2>
        <p className="mt-2 text-[17px] font-semibold text-[#142e24]">{org.displayName ?? org.name}</p>
        <p className="mt-1 text-sm text-[#52665b]">Your display name and logo help employees choose the right workplace when they switch accounts.</p>
        <div className="mt-3 h-px bg-[#dfe5dd]" />
        <p className="mt-3 text-xs font-medium text-[#52655b]">HR or payroll contact</p>
        <p className="mt-1 text-sm font-semibold text-[#142e24]">{org.contactEmail}</p>
      </aside>
    }>
      <SettingsPanel title="Organisation details" description="Manage the workplace identity and contact shown in the employee app." icon="/icons/settings/org-lg.svg" tile="bg-[#fff0e7]">
        <div className="mt-3 flex h-16 items-center gap-3">
          <img src="/icons/avatar.png" alt="" width={40} height={40} className="size-10 rounded-full" />
          <div>
            <p className="text-[17px] font-semibold text-[#142e24]">{org.name}</p>
            <p className="text-[13px] text-[#52655b]">{org.location} · Africa/Lagos (WAT)</p>
          </div>
        </div>
        <div className="h-px bg-[#dfe5dd]" />
        <label className="mt-3.5 block text-sm">
          <span className="font-medium text-[#142e24]">Employee contact email</span>
          <span className="mt-1.5 flex h-11 items-center justify-between rounded-lg border border-[#dce4dd] px-3">
            <span className="text-sm text-[#142e24]">{org.contactEmail}</span>
            <img src="/icons/settings/mail.svg" alt="" className="size-[15px]" />
          </span>
        </label>
        <div className="mt-3 flex h-14 items-center justify-end">
          <Link href="/settings/organisation/edit" className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-[#113829] px-3 text-[13px] font-medium text-white">
            <img src="/icons/settings/edit.svg" alt="" className="size-[15px]" />
            Edit organisation
          </Link>
        </div>
      </SettingsPanel>
      <section className="mt-4 rounded-[12px] border border-[#dce4dd] bg-white px-1.5 pt-4 pb-2.5">
        <h2 className="px-[13px] text-lg font-semibold text-[#142e24]">Workspace activity</h2>
        <div className="mx-[13px] mt-2.5 h-px bg-[#e9ede8]" />
        <Link href="/settings/audit" className="flex h-[60px] items-center justify-between px-[13px]">
          <span className="flex min-w-0 items-center gap-2.5">
            <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#f1ecf6]">
              <img src="/icons/settings/history.svg" alt="" className="size-[15.6px]" />
            </span>
            <span>
              <span className="block text-[15px] font-medium text-[#142e24]">Audit log</span>
              <span className="block text-sm text-[#52665b]">Review access changes, exports and sensitive workspace actions.</span>
            </span>
          </span>
          <img src="/icons/settings/chev.svg" alt="" className="size-[15px]" />
        </Link>
      </section>
    </SettingsFrame>
  );
}

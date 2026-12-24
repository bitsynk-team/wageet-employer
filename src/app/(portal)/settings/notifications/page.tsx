"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SettingsFrame, SettingsPanel } from "@/components/portal/settings-nav";
import { usePortal } from "@/components/portal/store";

const alerts = [
  ["Payroll deadlines", "Cutoffs, paydays and exceptions that need a review."],
  ["Funding & payouts", "Confirmed top-ups, failed transfers and reversals."],
  ["Earnings delivery", "Missed syncs, rejected records and upload issues."],
  ["Employee setup", "Invitation failures and bank verification issues."],
];

export default function NotificationSettingsPage() {
  const portal = usePortal();
  const params = useSearchParams();
  const combo = params.get("combo");
  const [selected, setSelected] = useState<string[]>(alerts.map(([title]) => title));

  useEffect(() => {
    if (combo === "off") setSelected([]);
    else if (combo === "payroll") setSelected(["Payroll deadlines"]);
    else if (combo === "employee-off") setSelected(["Payroll deadlines", "Funding & payouts", "Earnings delivery"]);
    else if (combo === "all" || !combo) setSelected(alerts.map(([title]) => title));
  }, [combo]);

  function toggle(title: string) {
    setSelected((current) => {
      const next = current.includes(title) ? current.filter((item) => item !== title) : [...current, title];
      portal.notify(next.length ? "Notification preferences saved." : "Optional alerts are off. Security notices still send.");
      return next;
    });
  }

  return (
    <SettingsFrame description="Choose which workplace alerts reach your administrator email." aside={
      <div className="space-y-4">
        <aside className="rounded-[12px] border border-[#dce4dd] bg-[#f5f7f3] p-4">
          <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#fbf1de]">
            <img src="/icons/settings/bell-aside.svg" alt="" className="size-4" />
          </span>
          <h2 className="mt-2 text-base font-semibold text-[#142e24]">Delivery channels</h2>
          <p className="mt-2 text-sm text-[#52665b]">Alerts go to the email address you use to sign in to the employer portal.</p>
        </aside>
        <aside className="rounded-[12px] border border-[#dce4dd] bg-[#f5f7f3] p-4">
          <span className="inline-flex size-8 items-center justify-center rounded-[10px] bg-[#f1ecf6]">
            <img src="/icons/settings/shield.svg" alt="" className="size-4" />
          </span>
          <h2 className="mt-2 text-base font-semibold text-[#142e24]">Security notices</h2>
          <p className="mt-2 text-sm text-[#52665b]">Sign-in and account recovery emails are always delivered.</p>
        </aside>
      </div>
    }>
      <SettingsPanel title="Email alerts" description="Choose which workplace events reach your sign-in email. Changes save automatically." icon="/icons/settings/bell-lg.svg" tile="bg-[#fbf1de]">
        <ul>
          {alerts.map(([title, body], index) => (
            <li key={title} className={`flex h-[72px] items-center justify-between gap-4 ${index < alerts.length - 1 ? "border-b border-[#e9ede8]" : ""}`}>
              <span>
                <span className="block text-[15px] font-medium text-[#142e24]">{title}</span>
                <span className="block text-sm text-[#52665b]">{body}</span>
              </span>
              <button type="button" role="switch" aria-checked={selected.includes(title)} aria-label={title} onClick={() => toggle(title)} className={`relative h-[23px] w-10 rounded-full ${selected.includes(title) ? "bg-[#206a49]" : "bg-[#cad3cd]"}`}>
                <span className={`absolute top-[3px] size-[17px] rounded-full bg-white ${selected.includes(title) ? "left-[20px]" : "left-[3px]"}`} />
              </button>
            </li>
          ))}
        </ul>
      </SettingsPanel>
    </SettingsFrame>
  );
}

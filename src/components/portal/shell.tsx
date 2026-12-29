"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "cn";
import { Icon } from "@/components/portal/icons";
import { usePortal } from "@/components/portal/store";
import { StateMenu } from "@/components/portal/state-menu";

const mainNav = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  {
    href: "/employees",
    label: "Employees",
    icon: "employees",
    children: [
      { href: "/employees?invite=1", label: "Add New" },
      { href: "/employees", label: "All employees" },
    ],
  },
  {
    href: "/work-records",
    label: "Work Records",
    icon: "records",
    children: [
      { href: "/work-records/all?add=1", label: "Add New" },
      { href: "/work-records/all", label: "All Work records" },
    ],
  },
  { href: "/integrations", label: "Integrations", icon: "link" },
  { href: "/payroll", label: "Payroll", icon: "payroll" },
  {
    href: "/transactions",
    label: "Transactions",
    icon: "invoice",
    children: [
      { href: "/transactions/salaries", label: "Salary payments" },
      { href: "/transactions", label: "Employee withdrawals" },
    ],
  },
  { href: "/access-policy", label: "Access Policy", icon: "shield" },
  { href: "/roles", label: "Roles & Permission", icon: "briefcase" },
] as const;

const accountNav = [
  { href: "/settings", label: "Account Settings", icon: "settings" },
  { href: "/help", label: "Help & Support", icon: "headset" },
];

function NavLink({
  href,
  label,
  icon,
  active,
  collapsed,
  caret,
  onNavigate,
  onToggle,
}: {
  href: string;
  label: string;
  icon: string;
  active: boolean;
  collapsed: boolean;
  caret?: "up" | "down";
  onNavigate?: () => void;
  onToggle?: () => void;
}) {
  return (
    <div className={cn("flex", collapsed ? "justify-center" : "w-full")}>
      <div
        className={cn(
          "flex h-8 items-center rounded-lg text-xs tracking-[-0.12px]",
          collapsed ? "w-8 justify-center" : "w-full gap-2 px-3",
          active ? "bg-white font-medium text-[#236355] shadow-[0px_1px_1.5px_rgba(0,0,0,0.05)]" : "text-[#666e6d]",
        )}
      >
      <Link href={href} aria-current={active ? "page" : undefined} title={label} onClick={onNavigate} className={cn("flex items-center", collapsed ? "justify-center" : "min-w-0 flex-1 gap-2")}>
        {active && icon !== "headset" ? <ActiveIcon name={icon} /> : <Icon name={icon} className="size-4" />}
        {collapsed ? <span className="sr-only">{label}</span> : <span className="truncate">{label}</span>}
      </Link>
      {caret && !collapsed ? (
        <button type="button" className="inline-flex size-4 items-center justify-center" aria-expanded={caret === "up"} aria-label={caret === "up" ? `Collapse ${label}` : `Expand ${label}`} onClick={onToggle}>
          <Icon name="caret" className={cn("size-3", caret === "up" && "rotate-180")} />
        </button>
      ) : null}
      </div>
    </div>
  );
}

function ActiveIcon({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="inline-block size-4 shrink-0 bg-[#236355]"
      style={{
        WebkitMask: `url(/icons/${name}.svg) center / contain no-repeat`,
        mask: `url(/icons/${name}.svg) center / contain no-repeat`,
      }}
    />
  );
}

function childIsActive(href: string, pathname: string, search: string) {
  const url = new URL(href, "http://wageet.local");
  if (url.searchParams.get("invite") === "1") return pathname === "/employees" && search.includes("invite=1");
  if (url.pathname === "/employees") return pathname.startsWith("/employees") && !search.includes("invite=1");
  if (url.searchParams.get("add") === "1") return pathname.startsWith("/work-records/all") && search.includes("add=1");
  if (url.pathname === "/work-records/all") return pathname.startsWith("/work-records/all") && !search.includes("add=1");
  if (url.pathname === "/transactions/salaries") return pathname.startsWith("/transactions/salaries");
  if (url.pathname === "/transactions") return pathname.startsWith("/transactions") && !pathname.startsWith("/transactions/salaries");
  return pathname === url.pathname;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const router = useRouter();
  const portal = usePortal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(sectionFor(pathname));
  const [trackedPath, setTrackedPath] = useState(pathname);
  if (pathname !== trackedPath) {
    setTrackedPath(pathname);
    setExpanded(sectionFor(pathname));
  }
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenu = profileOpen || (pathname === "/dashboard" && new URLSearchParams(search).get("menu") === "profile");
  const [signOutOpen, setSignOutOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const title = titleFor(pathname);
  const quietHeader = pathname === "/dashboard" || pathname.startsWith("/dashboard/notifications") || pathname.startsWith("/dashboard/payroll-close") || pathname.startsWith("/payroll") || pathname.startsWith("/transactions") || pathname.startsWith("/integrations") || pathname.startsWith("/settings") || pathname.startsWith("/roles") || pathname.startsWith("/access-policy");
  const crumb = crumbFor(pathname, portal, search);
  const closeBadge = pathname.startsWith("/dashboard/payroll-close") ? closeBadgeFor(portal, search) : pathname.startsWith("/transactions/salaries") ? salaryBadgeFor(portal, search) : null;
  const unread = portal.notices.filter((item) => !item.read).length;

  const sidebar = (
    <div className="flex h-full flex-col bg-[#f9fafa]">
      <div className={cn("flex h-14 items-center border-b border-[#e7e9e9] px-3", portal.collapsed ? "justify-center" : "justify-between")}>
        <Link href="/dashboard" className={portal.collapsed ? "sr-only" : undefined} onClick={() => setMobileOpen(false)}>
          <img src="/icons/wordmark.svg" alt="Wageet" width={75} height={24} className="h-6 w-[75px]" />
        </Link>
        <button type="button" className="hidden size-6 items-center justify-center lg:inline-flex" aria-label="Collapse sidebar" onClick={() => portal.setCollapsed(!portal.collapsed)}>
          <Icon name="sidebar" className="size-6" />
        </button>
      </div>
      <div className="border-b border-[#e7e9e9] px-3 py-4">
        <button type="button" className={cn("flex w-full items-center text-left", portal.collapsed ? "justify-center" : "gap-2")} onClick={() => setWorkspaceOpen((open) => !open)} aria-expanded={workspaceOpen}>
          <img src="/icons/avatar.png" alt="" width={32} height={32} className="size-8 rounded-full" />
          {portal.collapsed ? null : (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-[#0f2a1f]">{portal.workspaceName}</span>
                <span className="block text-xs text-[#526459]">Employer Dashboard</span>
              </span>
              <Icon name="chevrons" className="size-5" />
            </>
          )}
        </button>
        {workspaceOpen && !portal.collapsed ? (
          <div className="mt-2 rounded-lg border border-[#e4e4e7] bg-white p-1">
            {["Acme Foods Ltd", "Northwind Retail"].map((name) => (
              <button
                key={name}
                type="button"
                className="block w-full rounded-md px-2 py-2 text-left text-sm hover:bg-[#eaf0ec]"
                onClick={() => {
                  portal.switchWorkspace(name);
                  setWorkspaceOpen(false);
                }}
              >
                {name}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="px-3 pt-3">
          <NavLink href="/get-started" label="Get Started" icon="get-started" active={pathname.startsWith("/get-started")} collapsed={portal.collapsed} onNavigate={() => setMobileOpen(false)} />
        </div>
        <p className={cn("px-5 pt-3 text-[10px] tracking-[0.4px] text-[#adb1b1] uppercase", portal.collapsed && "sr-only")}>Main menu</p>
        <nav aria-label="Main menu" className="flex flex-col gap-0.5 p-3">
          {mainNav.map((item) => {
            const active = item.href === "/payroll"
              ? pathname.startsWith("/payroll") || pathname.startsWith("/dashboard/payroll-close")
              : pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <div key={item.href}>
                <NavLink
                  href={item.href}
                  label={item.label}
                  icon={item.icon}
                  active={active}
                  collapsed={portal.collapsed}
                  caret={"children" in item ? (expanded === item.href ? "up" : "down") : undefined}
                  onNavigate={() => {
                    setMobileOpen(false);
                    if ("children" in item) setExpanded(item.href);
                  }}
                  onToggle={() => setExpanded((current) => (current === item.href ? null : item.href))}
                />
                {"children" in item && expanded === item.href && !portal.collapsed ? (
                  <div className="mt-0.5 mb-1 ml-[22px] flex flex-col border-l border-[#e7e9e9] py-1 pl-3">
                    {item.children.map((child) => {
                      const current = childIsActive(child.href, pathname, search);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          aria-current={current ? "page" : undefined}
                          onClick={() => setMobileOpen(false)}
                          className={cn("rounded-md px-2 py-1.5 text-xs", current ? "font-medium text-[#236355]" : "text-[#666e6d] hover:text-[#0f2a1f]")}
                        >
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          })}
        </nav>
        <p className={cn("px-5 pt-2 text-[10px] tracking-[0.4px] text-[#adb1b1] uppercase", portal.collapsed && "sr-only")}>Account & Support</p>
        <nav aria-label="Account and support" className="flex flex-col gap-1 p-3">
          {accountNav.map((item) => (
            <NavLink key={item.href} href={item.href} label={item.label} icon={item.icon} active={pathname.startsWith(item.href)} collapsed={portal.collapsed} onNavigate={() => setMobileOpen(false)} />
          ))}
        </nav>
      </div>
      <div className="relative p-3">
        <button type="button" className={cn("flex w-full items-center gap-2 rounded-xl bg-white text-left shadow-[0px_4px_12px_rgba(20,32,31,0.02)]", portal.collapsed ? "justify-center p-1.5" : "p-2")} onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
          {portal.collapsed ? (
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-[#e7f3ee] text-[11px] font-medium text-[#153a2b]">{portal.profile.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase()}</span>
          ) : (
            <>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-medium tracking-[-0.12px] text-[#14201f]">{portal.profile.name}</span>
                <span className="block truncate text-[11px] text-[#666e6d]">{portal.profile.email}</span>
              </span>
              <Icon name="caret" className="size-3" />
            </>
          )}
        </button>
        {profileMenu ? (
          <div className={cn("absolute bottom-16 z-30 rounded-xl border border-[#e4e4e7] bg-white p-1 shadow-lg", portal.collapsed ? "left-3 w-[216px]" : "right-3 left-3")}>
            <Link href="/settings" className="flex items-center gap-2 rounded-md px-2 py-2 text-sm whitespace-nowrap hover:bg-[#eaf0ec]" onClick={() => { setProfileOpen(false); setMobileOpen(false); }}>
              <img src="/icons/settings/user.svg" alt="" className="size-4 shrink-0" />
              Profile & security
            </Link>
            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm whitespace-nowrap text-[#b42318] hover:bg-[#fdf2f0]"
              onClick={() => {
                setProfileOpen(false);
                setSignOutOpen(true);
              }}
            >
              <img src="/icons/logout-badge.svg" alt="" className="size-4 shrink-0" />
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh bg-[#f8f8f8]">
      <aside className={cn("sticky top-0 z-20 hidden h-svh shrink-0 border-r border-[#e7e9e9] lg:block", portal.collapsed ? "w-[72px]" : "w-60")}>{sidebar}</aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-60">{sidebar}</aside>
        </div>
      ) : null}
      <div className="min-w-0 flex-1 p-3">
        <div className="flex min-h-[calc(100svh-24px)] flex-col overflow-hidden rounded-2xl border border-[#e4e4e7] bg-white shadow-[0px_1.5px_2px_-1px_rgba(3,7,18,0.05)]">
          <header className="flex h-16 items-center justify-between gap-2 border-b border-[#ececed] px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <button type="button" className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg lg:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
                <Icon name="sidebar" className="size-5" />
              </button>
              {crumb ? (
                <PagePath backHref={crumb.backHref} parent={crumb.parent} current={crumb.current} middle={crumb.middle} parentHref={crumb.parentHref} />
              ) : (
                <p className="truncate text-base font-medium tracking-[-0.4px] text-[#09090b]">{title}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {closeBadge ? <CloseBadge label={closeBadge.label} tone={closeBadge.tone} /> : null}
              {quietHeader ? null : <button
                type="button"
                className="relative inline-flex size-8 items-center justify-center rounded-full border border-[#e4e4e7] bg-white"
                aria-label="Notifications"
                onClick={() => {
                  setNoticesOpen((open) => !open);
                  portal.markNoticesRead();
                }}
              >
                <Icon name="bell" className="size-4" />
                {unread > 0 ? <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-[#fa4d01]" /> : null}
              </button>}
              {quietHeader ? null : <div className="relative">
                <button type="button" className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#65a30d] bg-white px-3 text-xs font-medium text-[#09090b]" aria-expanded={generateOpen} onClick={() => setGenerateOpen((open) => !open)}>
                  <Icon name="sparkle" className="size-3.5" />
                  Generate
                </button>
                {generateOpen ? (
                  <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-[#e4e4e7] bg-white p-1 shadow-lg">
                    {["Export CSV", "Export Excel"].map((label) => (
                      <button
                        key={label}
                        type="button"
                        className="block w-full rounded-md px-2 py-2 text-left text-sm hover:bg-[#eaf0ec]"
                        onClick={() => {
                          portal.notify(`${label} is ready to download.`);
                          setGenerateOpen(false);
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>}
            </div>
          </header>
          {noticesOpen ? (
            <div className="border-b border-[#ececed] bg-[#f8f8f8] px-4 py-3">
              <p className="text-xs font-medium tracking-[0.12em] text-[#666e6d] uppercase">Notification centre</p>
              <ul className="mt-2 space-y-2">
                {portal.notices.map((notice) => (
                  <li key={notice.id} className="rounded-lg bg-white px-3 py-2">
                    <p className="text-sm font-medium text-[#0f2a1f]">{notice.title}</p>
                    <p className="text-xs text-[#526459]">{notice.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <div id="main" className="min-w-0 flex-1 overflow-auto">
            {children}
          </div>
        </div>
      </div>
      <StateMenu />
      {portal.toast ? (
        <div className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#0f2a1f] px-4 py-2 text-sm text-white">
          {portal.toast.message}
          <button type="button" className="text-xs underline" onClick={portal.dismissToast}>
            Dismiss
          </button>
        </div>
      ) : null}
      {signOutOpen ? <SignOutDialog onClose={() => setSignOutOpen(false)} onConfirm={() => { portal.signOut(); router.push("/sign-in"); }} /> : null}
    </div>
  );
}

function SignOutDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
      <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close dialog" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-labelledby="sign-out-title" className="relative z-10 w-full max-w-[466px] rounded-2xl bg-white p-6 shadow-xl">
        <img src="/icons/logout-badge.svg" alt="" className="size-9" />
        <h2 id="sign-out-title" className="mt-3 text-2xl font-semibold tracking-[-0.3px] text-[#142e24]">Sign out of Wageet?</h2>
        <p className="mt-2 text-sm leading-snug text-[#52655b]">This ends your administrator session on this device. You can sign in again with your work account.</p>
          <div className="mt-4 border-t border-[#dfe5dd] pt-4">
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" className="h-10 rounded-lg border border-[#dfe5dd] bg-white px-3 text-sm font-medium text-[#142e24]" onClick={onClose}>Stay signed in</button>
            <button type="button" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#a44035] px-3 text-sm font-medium text-white" onClick={onConfirm}>
              <img src="/icons/logout.svg" alt="" className="size-[15px]" />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function sectionFor(pathname: string) {
  if (pathname.startsWith("/employees")) return "/employees";
  if (pathname.startsWith("/work-records")) return "/work-records";
  if (pathname.startsWith("/transactions")) return "/transactions";
  return null;
}

function PagePath({ backHref, parent, current, middle, parentHref }: { backHref: string; parent: string; current: string; middle?: { href: string; label: string }; parentHref?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Link href={backHref} className="inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-[7px] border border-[#dfe5df] bg-white px-2.5 text-sm font-medium text-[#162e25]">
        <img src="/icons/help/back.svg" alt="" className="size-4" />
        Back
      </Link>
      <span className="hidden h-5 w-px bg-[#dfe5df] sm:block" />
      <Link href={parentHref ?? backHref} className="hidden truncate text-sm text-[#4e6358] sm:inline">{parent}</Link>
      {middle ? (
        <>
          <span className="hidden text-sm text-[#4e6358] sm:inline">/</span>
          <Link href={middle.href} className="hidden truncate text-sm text-[#4e6358] sm:inline">{middle.label}</Link>
        </>
      ) : null}
      <span className="hidden text-sm text-[#4e6358] sm:inline">/</span>
      <p className="truncate text-base font-medium text-[#162e25]">{current}</p>
    </div>
  );
}

function CloseBadge({ label, tone }: { label: string; tone: "green" | "blue" | "amber" | "red" | "muted" }) {
  const styles = {
    green: "bg-[#e1f4ef] text-[#1a6849]",
    blue: "bg-[#eaf2f9] text-[#245c85]",
    amber: "bg-[#fff4d9] text-[#80570c]",
    red: "bg-[#fdebe8] text-[#b42318]",
    muted: "bg-[#f4f5ef] text-[#526459]",
  } as const;
  const dots = {
    green: "bg-[#1a6849]",
    blue: "bg-[#245c85]",
    amber: "bg-[#80570c]",
    red: "bg-[#b42318]",
    muted: "bg-[#526459]",
  } as const;
  return (
    <span className={`inline-flex h-[22px] items-center gap-1.5 rounded px-2 text-[11px] font-medium ${styles[tone]}`}>
      <span className={`size-[5px] rounded-full ${dots[tone]}`} />
      {label}
    </span>
  );
}

function crumbFor(pathname: string, portal: ReturnType<typeof usePortal>, search: string) {
  if (pathname.startsWith("/dashboard/notifications")) return { backHref: "/dashboard", parent: "Dashboard", current: "Notifications", middle: { href: "/dashboard/notifications", label: "Notifications" } };
  if (pathname.startsWith("/dashboard/add-funds")) {
    const step = new URLSearchParams(search).get("step");
    if (step === "expired" || portal.fundingPhase === "expired") return { backHref: "/dashboard/add-funds", parent: "Dashboard", current: "Account expired", middle: { href: "/dashboard/add-funds", label: "Add funds" } };
    if (step === "pending" || portal.fundingPhase === "confirming") return { backHref: "/dashboard/add-funds", parent: "Dashboard", current: "Transfer pending", middle: { href: "/dashboard/add-funds", label: "Add funds" } };
    if (step === "transfer" || portal.fundingPhase === "transfer") return { backHref: "/dashboard/add-funds", parent: "Dashboard", current: "Transfer details", middle: { href: "/dashboard/add-funds", label: "Add funds" } };
    return { backHref: "/dashboard", parent: "Dashboard", current: "Add funds" };
  }
  if (pathname.startsWith("/dashboard/payroll-close")) {
    const scheduled = portal.salaryPayer === "wageet" && portal.salaryEnabled && portal.payrollPhase === "scheduled";
    return { backHref: "/payroll", parent: "Payroll runs", current: scheduled ? "Scheduled salaries" : "Payroll close" };
  }
  if (pathname.startsWith("/payroll")) return { backHref: "/dashboard", parent: "Dashboard", current: "Payroll runs" };
  if (pathname.startsWith("/transactions/salaries")) {
    const tracking = salaryTrackingView(portal, search);
    if (tracking) return { backHref: "/transactions", parent: "Transactions", current: "November 2026 salary", middle: { href: "/transactions/salaries", label: "Salary payments" } };
    return { backHref: "/transactions", parent: "Transactions", current: "Salary payments" };
  }
  if (pathname.startsWith("/integrations/payroll-deductions")) return { backHref: "/integrations", parent: "Integrations", current: "Payroll deductions" };
  if (pathname.startsWith("/integrations/salary-payments")) return { backHref: "/integrations", parent: "Integrations", current: "Salary payments" };
  if (pathname.startsWith("/integrations/api/disconnect")) return { backHref: "/integrations/api", parent: "Integrations", parentHref: "/integrations", current: "Disconnect payroll API" };
  if (pathname.startsWith("/integrations/api/configure")) return { backHref: "/integrations", parent: "Integrations", current: "Configure payroll API" };
  if (pathname.startsWith("/integrations/api/webhook")) return { backHref: "/integrations/api/keys", parent: "Integrations", parentHref: "/integrations", current: "Configure webhook" };
  if (pathname.startsWith("/integrations/api/keys")) return { backHref: "/integrations/api", parent: "Integrations", parentHref: "/integrations", current: "API keys & webhooks" };
  if (pathname.startsWith("/integrations/api")) return { backHref: "/integrations", parent: "Integrations", current: "Payroll API" };
  if (pathname.startsWith("/integrations/sftp/disconnect")) return { backHref: "/integrations/sftp", parent: "Integrations", parentHref: "/integrations", current: "Disconnect secure file transfer" };
  if (pathname.startsWith("/integrations/sftp/configure")) return { backHref: "/integrations", parent: "Integrations", current: "Configure secure file transfer" };
  if (pathname.startsWith("/integrations/sftp")) return { backHref: "/integrations", parent: "Integrations", current: "Secure file transfer" };
  if (pathname.startsWith("/integrations/deliveries/") && pathname.endsWith("/retry")) return { backHref: "/integrations/deliveries", parent: "Integrations", parentHref: "/integrations", current: "Retry payroll delivery" };
  if (pathname.startsWith("/integrations/deliveries/")) {
    const id = pathname.slice("/integrations/deliveries/".length);
    const delivery = portal.deliveries.find((item) => item.id === id);
    const current = delivery?.kind === "recovered" ? "Delivery recovered" : delivery?.kind === "file" ? "Spreadsheet delivery" : delivery?.kind === "failed" ? "Failed payroll delivery" : "Payroll API delivery";
    return { backHref: "/integrations/deliveries", parent: "Integrations", parentHref: "/integrations", current };
  }
  if (pathname.startsWith("/integrations/deliveries")) return { backHref: "/integrations", parent: "Integrations", current: "Delivery history" };
  if (pathname.startsWith("/integrations/add")) return { backHref: "/integrations", parent: "Integrations", current: "Add integration" };
  if (pathname.startsWith("/integrations")) return { backHref: "/dashboard", parent: "Dashboard", current: "Integrations" };
  if (pathname.startsWith("/transactions/")) {
    const id = pathname.slice("/transactions/".length);
    const item = portal.transactions.find((row) => row.id === id);
    if (item?.kind === "Top-up") return { backHref: "/dashboard", parent: "Dashboard", current: "Funding details", middle: { href: "/transactions?type=Top-up", label: "Funding history" } };
    return { backHref: "/transactions", parent: "Transactions", current: item?.reference ?? "Withdrawal details", middle: { href: "/transactions", label: "Employee withdrawals" } };
  }
  if (pathname === "/transactions") {
    const type = new URLSearchParams(search).get("type");
    if (type === "Top-up" || type === "Funding") return { backHref: "/dashboard", parent: "Dashboard", current: "Funding history" };
    return { backHref: "/dashboard", parent: "Transactions", current: "Employee withdrawals" };
  }
  if (pathname.startsWith("/settings/audit/")) return { backHref: "/settings/audit", parent: "Account settings", parentHref: "/settings", current: "Audit event", middle: { href: "/settings/audit", label: "Audit log" } };
  if (pathname.startsWith("/settings/audit")) return { backHref: "/settings/organisation", parent: "Account settings", parentHref: "/settings", current: "Audit log" };
  if (pathname.startsWith("/settings/organisation/edit")) return { backHref: "/settings/organisation", parent: "Account settings", parentHref: "/settings", current: "Edit organisation", middle: { href: "/settings/organisation", label: "Organisation" } };
  if (pathname.startsWith("/settings/payroll/payments")) {
    const setup = new URLSearchParams(search).get("setup") === "1" || new URLSearchParams(search).get("conflict") === "1" || (portal.salarySetupStarted && !portal.salaryEnabled);
    return { backHref: "/settings/payroll", parent: "Account settings", parentHref: "/settings", current: setup ? "Salary setup" : "Payment settings", middle: { href: "/settings/payroll", label: "Payroll schedule" } };
  }
  if (pathname.startsWith("/settings/payroll/edit")) return { backHref: "/settings/payroll", parent: "Account settings", parentHref: "/settings", current: "Edit schedule", middle: { href: "/settings/payroll", label: "Payroll schedule" } };
  if (pathname.startsWith("/settings/organisation")) return { backHref: "/settings", parent: "Account settings", parentHref: "/settings", current: "Organisation" };
  if (pathname.startsWith("/settings/payroll")) return { backHref: "/settings", parent: "Account settings", parentHref: "/settings", current: "Payroll schedule" };
  if (pathname.startsWith("/settings/notifications")) return { backHref: "/settings", parent: "Account settings", parentHref: "/settings", current: "Notifications" };
  if (pathname.startsWith("/settings")) return { backHref: "/dashboard", parent: "Account settings", parentHref: "/settings", current: "Profile & security" };
  if (pathname.startsWith("/employees/")) {
    const id = pathname.slice("/employees/".length);
    const person = portal.employees.find((item) => item.id === id);
    const invited = new URLSearchParams(search).get("view") === "invitation" || person?.status === "Invited";
    return {
      backHref: invited ? "/employees?view=invited" : "/employees",
      parent: "Employees",
      parentHref: "/employees",
      current: person?.name ?? "Employee details",
      middle: { href: invited ? "/employees?view=invited" : "/employees", label: invited ? "Invited" : "All employees" },
    };
  }
  if (pathname.startsWith("/employees")) {
    const invited = new URLSearchParams(search).get("view") === "invited";
    return { backHref: "/dashboard", parent: "Employees", parentHref: "/employees", current: invited ? "Invited" : "All employees" };
  }
  if (pathname.startsWith("/work-records")) {
    const params = new URLSearchParams(search);
    if (pathname.startsWith("/work-records/upload/review/correct")) return { backHref: "/work-records/upload/review", parent: "Work records", parentHref: "/work-records", current: "Correct row 3" };
    if (pathname.startsWith("/work-records/upload/review") && params.get("period") === "past") return { backHref: "/work-records/upload/past", parent: "Work records", parentHref: "/work-records", current: "Review past-period spreadsheet" };
    if (pathname.startsWith("/work-records/upload/review")) return { backHref: "/work-records/upload", parent: "Work records", parentHref: "/work-records", current: "Review spreadsheet" };
    if (pathname.startsWith("/work-records/upload/submission")) return { backHref: "/work-records/all?view=submissions", parent: "Work records", parentHref: "/work-records", current: "Submission details" };
    if (pathname.startsWith("/work-records/upload/past")) return { backHref: "/work-records/upload", parent: "Work records", parentHref: "/work-records", current: "Upload past-period records" };
    if (pathname.startsWith("/work-records/upload")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Upload work records" };
    if (pathname.startsWith("/work-records/sources")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Earnings sources" };
    if (pathname.startsWith("/work-records/salary/assigned")) return { backHref: "/work-records/salary/setup", parent: "Work records", parentHref: "/work-records", current: "Employee already assigned" };
    if (pathname.startsWith("/work-records/salary/setup")) return { backHref: "/work-records/salary", parent: "Work records", parentHref: "/work-records", current: "Set up salary accrual" };
    if (pathname.startsWith("/work-records/salary")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Salary accrual" };
    if (pathname.startsWith("/work-records/sync/reconnect")) return { backHref: "/work-records/sync/overdue", parent: "Work records", parentHref: "/work-records", current: "Reconnect payroll" };
    if (pathname.startsWith("/work-records/sync/overdue")) return { backHref: "/work-records/sync/history", parent: "Work records", parentHref: "/work-records", current: "Payroll delivery overdue" };
    if (pathname.startsWith("/work-records/sync/history")) return { backHref: "/work-records/sync", parent: "Work records", parentHref: "/work-records", current: "Delivery history" };
    if (pathname.startsWith("/work-records/sync/connect")) return { backHref: "/work-records/sync", parent: "Work records", parentHref: "/work-records", current: "Connect payroll" };
    if (pathname.startsWith("/work-records/sync")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Payroll sync" };
    if (pathname.startsWith("/work-records/manual/setup")) return { backHref: "/work-records/manual", parent: "Work records", parentHref: "/work-records", current: "Set up manual uploads" };
    if (pathname.startsWith("/work-records/manual")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Manual uploads" };
    if (pathname.startsWith("/work-records/held")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Records needing attention" };
    if (pathname.startsWith("/work-records/attention/leave")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Review unpaid leave" };
    if (pathname.startsWith("/work-records/attention/match")) return { backHref: "/work-records/held", parent: "Work records", parentHref: "/work-records", current: "Match employee ID" };
    if (pathname.startsWith("/work-records/attention/conflict")) return { backHref: "/work-records/held", parent: "Work records", parentHref: "/work-records", current: "Compare work records" };
    if (pathname.startsWith("/work-records/confirmed")) return { backHref: "/work-records", parent: "Work records", parentHref: "/work-records", current: "Confirmed work records" };
    if (pathname.startsWith("/work-records/all") || pathname === "/work-records" || pathname.startsWith("/work-records/")) return { backHref: pathname === "/work-records" ? "/dashboard" : "/work-records", parent: "Work records", parentHref: "/work-records", current: "All work records" };
  }
  if (pathname.startsWith("/roles/permissions/new")) return { backHref: "/roles?tab=permissions", parent: "Roles & permissions", parentHref: "/roles", current: "Create permission set" };
  if (pathname.startsWith("/roles/permissions/")) return { backHref: "/roles?tab=permissions", parent: "Roles & permissions", parentHref: "/roles", current: "Edit permission set" };
  if (pathname === "/roles/new") return { backHref: "/roles", parent: "Roles & permissions", parentHref: "/roles", current: "Create role" };
  if (pathname.startsWith("/roles/") && pathname.endsWith("/edit")) {
    const id = pathname.slice("/roles/".length, -"/edit".length);
    const role = portal.roles.find((item) => item.id === id);
    return { backHref: `/roles/${id}`, parent: "Roles & permissions", parentHref: "/roles", current: role?.name ?? "Edit permissions" };
  }
  if (pathname.startsWith("/roles/")) {
    const id = pathname.slice("/roles/".length);
    const role = portal.roles.find((item) => item.id === id);
    return { backHref: "/roles", parent: "Roles & permissions", parentHref: "/roles", current: role?.name ?? "Role" };
  }
  if (pathname.startsWith("/roles")) return { backHref: "/dashboard", parent: "Dashboard", current: "Roles & permissions" };
  if (pathname.startsWith("/access-policy")) {
    if (search.includes("from=setup")) return { backHref: "/get-started", parent: "Get Started", current: "Access policy" };
    return { backHref: "/dashboard", parent: "Dashboard", current: "Access policy" };
  }
  if (pathname.startsWith("/get-started/records/review")) return { backHref: "/get-started/records", parent: "Get Started", parentHref: "/get-started", current: "Review spreadsheet", middle: { href: "/get-started?section=earnings", label: "Earnings & Funding" } };
  if (pathname.startsWith("/get-started/records")) return { backHref: "/get-started?section=earnings", parent: "Get Started", parentHref: "/get-started", current: "Submit Work Records", middle: { href: "/get-started?section=earnings", label: "Earnings & Funding" } };
  if (pathname.startsWith("/get-started/funding")) {
    const params = new URLSearchParams(search);
    if (params.get("accounts") === "1") return { backHref: "/get-started/funding", parent: "Get Started", current: "Create funding accounts" };
    if (portal.fundingPhase === "expired") return { backHref: "/get-started", parent: "Get Started", current: "Your transfer account expired" };
    if (portal.fundingPhase === "confirming") return { backHref: "/get-started", parent: "Get Started", current: "Confirming your transfer" };
    if (portal.fundingPhase === "transfer") return { backHref: "/get-started", parent: "Get Started", current: "Transfer to your one-time account" };
    return { backHref: "/get-started", parent: "Get Started", current: "Prepare funding" };
  }
  if (pathname.startsWith("/get-started/employees/results")) {
    const demo = new URLSearchParams(search).get("demo");
    if (demo === "correct" || demo === "corrected") return { backHref: "/get-started/employees?mode=sheet", parent: "Get Started", current: "Review spreadsheet" };
    return { backHref: "/get-started?section=employees", parent: "Get Started", current: "Invitation results" };
  }
  if (pathname.startsWith("/get-started/employees")) {
    const params = new URLSearchParams(search);
    return { backHref: "/get-started?section=employees", parent: "Get Started", current: params.get("rows") === "3" ? "Invite 3 employees" : "Add Employees" };
  }
  if (pathname.startsWith("/get-started/banks")) return { backHref: "/get-started?section=employees", parent: "Get Started", current: "Complete Bank Details" };
  if (pathname.startsWith("/get-started/organisation")) return { backHref: "/get-started", parent: "Get Started", current: "Organization Details" };
  if (pathname.startsWith("/get-started/payroll")) return { backHref: "/get-started", parent: "Get Started", current: "Payroll Cycle" };
  if (pathname === "/get-started") {
    const section = new URLSearchParams(search).get("section");
    if (section === "employees") return { backHref: "/get-started", parent: "Get Started", current: "Employees setup" };
    if (section === "earnings") return { backHref: "/get-started", parent: "Get Started", current: "Earnings & Funding" };
  }
  return null;
}

function salaryTrackingView(portal: ReturnType<typeof usePortal>, search: string) {
  if (!(portal.salaryPayer === "wageet" && portal.salaryEnabled)) return false;
  if (["processing", "partial", "failed", "retry-pending"].includes(portal.payrollPhase)) return true;
  return portal.payrollPhase === "paid" && new URLSearchParams(search).get("view") === "tracking";
}

function salaryBadgeFor(portal: ReturnType<typeof usePortal>, search: string) {
  if (!salaryTrackingView(portal, search)) return null;
  if (portal.payrollPhase === "paid") return { label: "Paid", tone: "green" as const };
  if (portal.payrollPhase === "processing") return { label: "Processing", tone: "blue" as const };
  if (portal.payrollPhase === "partial") return { label: "Partially paid", tone: "amber" as const };
  if (portal.payrollPhase === "failed") return { label: "1 failed", tone: "red" as const };
  if (portal.payrollPhase === "retry-pending") return { label: "Retry pending", tone: "amber" as const };
  return null;
}

function closeBadgeFor(portal: ReturnType<typeof usePortal>, search: string) {
  if (new URLSearchParams(search).get("cycle") === "October") return { label: "No withdrawals", tone: "muted" as const };
  const wageet = portal.salaryPayer === "wageet" && portal.salaryEnabled;
  const phase = portal.payrollPhase;
  if (wageet) {
    const salaryPhase = phase === "ready" || phase === "pending-transfer" || phase === "reconciled" ? (portal.salarySource === "file" ? "upload" : "approval") : phase;
    if (salaryPhase === "scheduled") return { label: "Scheduled", tone: "blue" as const };
    if (salaryPhase === "awaiting-approval") return { label: "Awaiting approval", tone: "amber" as const };
    if (salaryPhase === "upload" || salaryPhase === "file-check") return { label: salaryPhase === "file-check" ? "Checking payroll" : "Awaiting payroll", tone: "blue" as const };
    if (["wrong-cycle", "record-errors", "empty-file", "missing-id", "bank-check", "pending-withdrawal", "discrepancy", "funding-gap", "no-employees"].includes(salaryPhase)) {
      return { label: salaryPhase === "funding-gap" ? "Funding needed" : salaryPhase === "missing-id" ? "Missing ID" : "Needs attention", tone: "amber" as const };
    }
    return { label: "Ready for approval", tone: "green" as const };
  }
  if (phase === "pending-transfer") return { label: "1 pending", tone: "amber" as const };
  if (phase === "delivery-failed") return { label: "Delivery failed", tone: "red" as const };
  if (phase === "response-delayed") return { label: "Awaiting response", tone: "amber" as const };
  if (phase === "payroll-check" || phase === "report-check") return { label: "Checking payroll", tone: "blue" as const };
  if (phase === "awaiting-report") return { label: "Awaiting report", tone: "amber" as const };
  if (phase === "wrong-report") return { label: "Wrong cycle", tone: "red" as const };
  if (phase === "empty-report") return { label: "Empty report", tone: "amber" as const };
  if (phase === "difference") return { label: "1 difference", tone: "amber" as const };
  if (phase === "reconciled") return { label: "Reconciled", tone: "green" as const };
  return { label: "Ready to send", tone: "green" as const };
}

function titleFor(pathname: string) {
  if (pathname.startsWith("/dashboard/notifications")) return "Notifications";
  if (pathname.startsWith("/dashboard/add-funds")) return "Earnings & funding";
  if (pathname.startsWith("/dashboard/payroll-close")) return "Payroll close";
  if (pathname.startsWith("/payroll")) return "Payroll runs";
  if (pathname.startsWith("/dashboard")) return "Dashboard";
  if (pathname.startsWith("/get-started")) return "Get Started";
  if (pathname.startsWith("/employees/")) return "Employees / Employee details";
  if (pathname.startsWith("/employees")) return "Employees";
  if (pathname.startsWith("/work-records")) return "Work records";
  if (pathname.startsWith("/integrations")) return "Integrations";
  if (pathname.startsWith("/transactions/salaries")) return "Salary payments";
  if (pathname.startsWith("/transactions")) return "Employee withdrawals";
  if (pathname.startsWith("/access-policy")) return "Access policy";
  if (pathname.startsWith("/roles")) return "Roles & permissions";
  if (pathname.startsWith("/settings")) return "Settings";
  if (pathname.startsWith("/help")) return "Help & support";
  return "Dashboard";
}

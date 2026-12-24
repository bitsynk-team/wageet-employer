"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DateField } from "@/components/portal/date-field";
import {
  EmpChip,
  EmpDialog,
  EmpFieldSelect,
  EmpIcon,
  EmpSelect,
  accountTone,
  downloadCsv,
  downloadPdf,
  employeeBanks,
  statusTone,
} from "@/components/portal/employees-ui";
import { usePortal } from "@/components/portal/store";
import type { Employee } from "@/lib/types";
import { cn } from "cn";

type Draft = { name: string; email: string; start: string; account: string; bank: string; open: boolean };

const emptyDraft = (): Draft => ({ name: "", email: "", start: "", account: "", bank: "", open: true });

export default function EmployeesPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#526459]">Loading employees…</p>}>
      <EmployeesContent />
    </Suspense>
  );
}

function EmployeesContent() {
  const params = useSearchParams();
  return <Directory search={params.toString()} />;
}

function Directory({ search }: { search: string }) {
  const portal = usePortal();
  const router = useRouter();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  function showTab(next: "all" | "invited") {
    setTab(next);
    setStatus("All status");
    setPage(1);
    if (next === "all") setSentNote("");
    router.replace(next === "invited" ? "/employees?view=invited" : "/employees");
  }
  const [tab, setTab] = useState<"all" | "invited">(params.get("view") === "invited" ? "invited" : "all");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") || "All status");
  const [sort, setSort] = useState(params.get("sort") === "az" ? "Name A–Z" : params.get("sort") === "za" ? "Name Z–A" : "Default order");
  const [pageSize, setPageSize] = useState("15");
  const [page, setPage] = useState(1);
  const [exportOpen, setExportOpen] = useState(false);
  const [prepared, setPrepared] = useState("");
  const [menuId, setMenuId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [rows, setRows] = useState<Draft[]>([emptyDraft()]);
  const [rowError, setRowError] = useState<string[]>([]);
  const [formNote, setFormNote] = useState("");
  const [sentNote, setSentNote] = useState("");

  useEffect(() => {
    const next = new URLSearchParams(search);
    setTab(next.get("view") === "invited" ? "invited" : "all");
    setQuery(next.get("q") ?? "");
    setStatus(next.get("status") || "All status");
    setSort(next.get("sort") === "az" ? "Name A–Z" : next.get("sort") === "za" ? "Name Z–A" : "Default order");
    setExportOpen(next.get("export") === "1");
    const exported = next.get("exported");
    if (exported === "csv") setPrepared(next.get("view") === "invited" ? "Your invitation list export is ready as CSV." : "Your employee list export is ready as CSV.");
    else if (exported === "pdf") setPrepared(next.get("view") === "invited" ? "Your invitation list export is ready as PDF." : "Your employee list export is ready as PDF.");
    else setPrepared("");
    setSentNote(next.get("sent") === "1" ? "Invitation sent." : "");
    const invite = next.get("invite") === "1";
    setInviteOpen(invite);
    if (invite) {
      const count = next.get("rows") === "2" ? 2 : 1;
      const error = next.get("error");
      const seeded = Array.from({ length: count }, (_, index) => ({
        name: error ? "Shai Hulud" : "",
        email: error === "required" ? "" : error ? "ada@acmefoods.com" : "",
        start: error === "account" ? "02/11/2026" : "",
        account: error === "account" ? "1023456780" : error === "required" ? "1023456789" : "",
        bank: "",
        open: true,
      }));
      setRows(seeded);
      setFormNote(error === "required" ? "Enter each email and start date." : "");
      setRowError(error === "account" ? seeded.map(() => "Couldn't verify Account number") : []);
    }
  }, [search]);

  const filtered = useMemo(() => {
    const list = portal.employees.filter((person) => {
      if (tab === "all" && person.status === "Invited") return false;
      const haystack = `${person.name} ${person.email} ${person.role} ${person.code} ${person.department}`.toLowerCase();
      if (query && !haystack.includes(query.toLowerCase())) return false;
      if (tab === "all" && status !== "All status" && person.status !== status) return false;
      if (tab === "invited" && status !== "All status" && person.delivery !== status) return false;
      return true;
    });
    const copy = [...list];
    if (sort === "Name A–Z") copy.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "Name Z–A") copy.sort((a, b) => b.name.localeCompare(a.name));
    return copy;
  }, [portal.employees, query, sort, status, tab]);

  const size = Number(pageSize);
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const visible = filtered.slice((page - 1) * size, page * size);
  const statusOptions = tab === "all" ? ["All status", "Active", "Inactive"] : ["All status", "Pending", "Delivery failed"];
  const emptyDirectory = params.get("empty") === "1";

  function exportFile(kind: "csv" | "pdf") {
    const headers = tab === "all"
      ? ["Name", "Email", "Role", "Joined Date", "Account Details", "Status"]
      : ["Name", "Email", "Role", "Invited Date", "Invited By", "Status"];
    const lines = filtered.map((person) =>
      tab === "all"
        ? [person.name, person.email, person.role, person.joined, person.account, person.status]
        : [person.name, person.email, person.role, person.joined, person.invitedBy, person.delivery],
    );
    const title = tab === "all" ? "employees" : "invitations";
    if (kind === "csv") downloadCsv(`${title}.csv`, headers, lines);
    else downloadPdf(`${title}.pdf`, tab === "all" ? "Employees" : "Invitations", headers, lines);
    setPrepared(tab === "all"
      ? `Your employee list export is ready as ${kind.toUpperCase()}.`
      : `Your invitation list export is ready as ${kind.toUpperCase()}.`);
    setExportOpen(false);
  }

  function sendInvites() {
    const next = rows.map((row) => {
      if (!row.name.trim() || !row.email.includes("@") || !row.start.trim()) return "Enter the name, email, and start date.";
      if (row.account && row.account !== "1023456789") return "Couldn't verify Account number";
      return "";
    });
    setRowError(next);
    if (next.some((item) => item === "Enter the name, email, and start date.")) {
      setFormNote("Enter each email and start date.");
      return;
    }
    if (next.some(Boolean)) {
      setFormNote("");
      return;
    }
    for (const row of rows) {
      const message = portal.inviteEmployee({
        name: row.name,
        email: row.email,
        role: "Member",
        joined: row.start,
        bank: row.account === "1023456789" && row.bank ? `${row.bank} · •••• ${row.account.slice(-4)}` : undefined,
      });
      if (message) {
        setRowError(rows.map(() => message));
        return;
      }
    }
    setInviteOpen(false);
    setTab("invited");
    router.replace("/employees?view=invited");
    setSentNote(rows.length === 1 ? "Invitation sent." : `${rows.length} invitations sent.`);
    setRows([emptyDraft()]);
    setFormNote("");
    setRowError([]);
  }

  return (
    <div className="px-4 py-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[18px] font-medium text-[#162e25]">Employees</h1>
          <p className="mt-1 text-sm text-[#526459]">{sentNote || prepared || "Invite and manage your employees"}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#e3e7e5] bg-white px-[15px] text-sm font-medium text-[#09090b]" onClick={() => setExportOpen(true)}>
            <EmpIcon name="download" />
            Export
          </button>
          <button type="button" className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0f2a1f] px-[15px] text-sm font-medium text-white" onClick={() => { setInviteOpen(true); setRows([emptyDraft()]); setRowError([]); setFormNote(""); }}>
            <EmpIcon name="invite" />
            Invite employee
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-6 border-b border-[#ececed] text-xs font-medium tracking-[0.08em]">
        <button type="button" className={cn("pb-2", tab === "all" ? "border-b-2 border-[#153a2b] text-[#162e25]" : "text-[#71717a]")} onClick={() => showTab("all")}>ALL EMPLOYEES</button>
        <button type="button" className={cn("pb-2", tab === "invited" ? "border-b-2 border-[#153a2b] text-[#162e25]" : "text-[#71717a]")} onClick={() => showTab("invited")}>INVITED</button>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <EmpSelect ariaLabel="Sort by" icon="sort" value={sort} display="Sort by" options={["Default order", "Name A–Z", "Name Z–A"]} onChange={(value) => { setSort(value); setPage(1); }} widthClass="w-auto min-w-[117px]" />
          <EmpSelect ariaLabel="Status" icon="status" value={status} options={statusOptions} onChange={(value) => { setStatus(value); setPage(1); }} widthClass="w-auto min-w-[128px]" />
        </div>
        <label className="relative sm:w-[220px]">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
            <EmpIcon name="search" />
          </span>
          <input className="h-9 w-full rounded-[7px] border border-[#dfe5dd] bg-white pr-3 pl-9 text-xs font-medium outline-none placeholder:text-[#98a29c]" placeholder="Search name or anything..." value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
        </label>
      </div>

      <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="bg-[#f7f7f5] text-xs text-[#71717a]">
              {(tab === "all"
                ? ["Name", "Email", "Role", "Joined Date", "Account Details", "Status", ""]
                : ["Name", "Email", "Role", "Invited Date", "Invited By", "Status", ""]
              ).map((heading) => (
                <th key={heading || "menu"} className="px-4 py-2 font-medium first:rounded-l-lg last:rounded-r-lg">{heading}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {emptyDirectory || visible.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center">
                  {emptyDirectory || (portal.employees.filter((person) => tab === "invited" || person.status !== "Invited").length === 0 && !query) ? (
                    <>
                      <p className="text-sm font-semibold text-[#162e25]">{tab === "all" ? "No employees yet" : "No invitations yet"}</p>
                      <p className="mt-1 text-sm text-[#526459]">Invite your first employee to start setting up earned wage access.</p>
                    </>
                  ) : (
                    <>
                      <p className="text-sm font-semibold text-[#162e25]">No matching {tab === "all" ? "employees" : "invitations"}</p>
                      <p className="mt-1 text-sm text-[#526459]">Try a different name or clear your filters.</p>
                      <button type="button" className="mt-3 inline-flex h-9 items-center rounded-lg border border-[#dce4de] px-3 text-sm font-medium text-[#162e25]" onClick={() => { setQuery(""); setStatus("All status"); setSort("Default order"); setPage(1); }}>Clear filters</button>
                    </>
                  )}
                </td>
              </tr>
            ) : visible.map((person) => (
              <tr key={person.id} className="border-b border-[#f3f3f1] hover:bg-[#f8f8f8]">
                <td className="px-4 py-3.5">
                  <Link href={tab === "invited" ? `/employees/${person.id}?view=invitation` : `/employees/${person.id}`} className="font-medium text-[#162e25]">{person.name}</Link>
                </td>
                <td className="px-4 py-3.5 text-[#3f3f46]">{person.email}</td>
                <td className="px-4 py-3.5 text-[#3f3f46]">{person.role}</td>
                {tab === "all" ? (
                  <>
                    <td className="px-4 py-3.5 text-[#3f3f46]">{person.joined}</td>
                    <td className={cn("px-4 py-3.5", accountTone(person.account))}>{person.account}</td>
                    <td className="px-4 py-3.5"><EmpChip label={person.status} tone={statusTone(person.status)} /></td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3.5 text-[#3f3f46]">{person.joined}</td>
                    <td className="px-4 py-3.5 text-[#3f3f46]">{person.invitedBy}</td>
                    <td className="px-4 py-3.5"><EmpChip label={person.delivery} tone={statusTone(person.delivery)} /></td>
                  </>
                )}
                <td className="relative px-4 py-3.5 text-right">
                  <button type="button" aria-label={`Actions for ${person.name}`} className="inline-flex size-8 items-center justify-center" onClick={() => setMenuId(menuId === person.id ? null : person.id)}>
                    <EmpIcon name="dots" />
                  </button>
                  {menuId === person.id ? <RowMenu person={person} invited={tab === "invited"} onClose={() => setMenuId(null)} /> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#ececed] pt-3 text-xs text-[#71717a]">
        <div className="flex items-center gap-3">
          <EmpSelect ariaLabel="Rows per page" value={`Show ${pageSize}`} options={["Show 15", "Show 25", "Show 50"]} onChange={(value) => { setPageSize(value.replace("Show ", "")); setPage(1); }} widthClass="w-[108px]" />
          <p>{filtered.length} {tab === "all" ? "employees" : "invitations"}</p>
        </div>
        <div className="flex items-center gap-1">
          {pages > 1 ? <button type="button" className="h-8 rounded-lg px-2 disabled:opacity-40" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</button> : null}
          <p>Page {page} of {pages}</p>
          {pages > 1 ? <button type="button" className="h-8 rounded-lg px-2 disabled:opacity-40" disabled={page >= pages} onClick={() => setPage((current) => current + 1)}>Next</button> : null}
        </div>
      </div>

      {exportOpen ? (
        <EmpDialog title="Export employees data" onClose={() => setExportOpen(false)} closeButton>
          <p className="text-base font-semibold text-[#142e24]">Choose a file format.</p>
          <p className="mt-1 text-sm text-[#52665b]">
            {tab === "all"
              ? "Easily transfer your data to. It includes Name, Email, Role, Joined Date, Account Details, Status."
              : "Easily transfer your data to. It includes Name, Email, Role, Invited Date, Invited By, Status."}
          </p>
          <button type="button" className="mt-4 flex w-full items-start gap-3 rounded-xl border border-[#dfe5dd] p-4 text-left hover:bg-[#f8f9f6]" onClick={() => exportFile("pdf")}>
            <EmpIcon name="pdf" className="size-7 shrink-0" />
            <span>
              <span className="block text-sm font-semibold text-[#142e24]">Export PDF</span>
              <span className="mt-1 block text-sm text-[#52665b]">Easily convert your documents to PDF. Save without hassle.</span>
            </span>
          </button>
          <button type="button" className="mt-3 flex w-full items-start gap-3 rounded-xl border border-[#dfe5dd] p-4 text-left hover:bg-[#f8f9f6]" onClick={() => exportFile("csv")}>
            <EmpIcon name="csv" className="size-7 shrink-0" />
            <span>
              <span className="block text-sm font-semibold text-[#142e24]">Export CSV</span>
              <span className="mt-1 block text-sm text-[#52665b]">Easy CSV format, simply export and save data.</span>
            </span>
          </button>
        </EmpDialog>
      ) : null}

      {inviteOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center">
          <button type="button" className="absolute inset-0 bg-[#0f2a1f]/40" aria-label="Close dialog" onClick={() => setInviteOpen(false)} />
          <div role="dialog" aria-modal="true" className="relative z-10 max-h-[90vh] w-full max-w-[560px] overflow-auto rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-[22px] font-semibold text-[#0f2a1f]">Add Employee</h2>
              <button type="button" aria-label="Close" className="inline-flex size-8 items-center justify-center rounded-md border border-[#dfe5dd]" onClick={() => setInviteOpen(false)}>
                <EmpIcon name="close" />
              </button>
            </div>
            {formNote ? <p className="mt-3 text-sm font-medium text-[#162e25]">{formNote}</p> : null}
            <div className="mt-4 space-y-5">
              {rows.map((row, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold">Employee {index + 1}</p>
                    {index > 0 ? (
                      <button type="button" className="inline-flex h-[26px] items-center gap-1.5 rounded-md bg-[#f8f8f8] px-2.5 text-xs font-medium text-[#fa4d01]" onClick={() => { setRows((current) => current.filter((_, rowIndex) => rowIndex !== index)); setRowError([]); }}>
                        Remove
                        <EmpIcon name="remove" className="size-[18px]" />
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <label className="text-sm">
                      <span className="mb-1 block font-medium">Name *</span>
                      <input className="h-11 w-full rounded-lg border border-[#dce4de] px-3 outline-none" value={row.name} onChange={(event) => updateRow(setRows, index, { name: event.target.value })} />
                    </label>
                    <label className="text-sm">
                      <span className="mb-1 block font-medium">Email *</span>
                      <input className="h-11 w-full rounded-lg border border-[#dce4de] px-3 outline-none" placeholder="Enter invitation email" value={row.email} onChange={(event) => updateRow(setRows, index, { email: event.target.value })} />
                    </label>
                  </div>
                  <div className="mt-3 block text-sm">
                    <span className="mb-1 block font-medium">Employment start date *</span>
                    <DateField format="dmy" placeholder="DD/MM/YYYY" value={row.start} onChange={(start) => updateRow(setRows, index, { start })} />
                  </div>
                  <button type="button" className="mt-4 flex w-full items-center justify-between text-sm font-semibold" onClick={() => updateRow(setRows, index, { open: !row.open })}>
                    Account Details
                    <EmpIcon name="caret" className={cn("size-4", row.open ? "" : "rotate-180")} />
                  </button>
                  {row.open ? (
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="text-sm">
                        <span className="mb-1 block font-medium">Account Number</span>
                        <input className={cn("h-11 w-full rounded-lg border px-3 outline-none", rowError[index] === "Couldn't verify Account number" || (row.account && row.account !== "1023456789") ? "border-[#d92d20]" : "border-[#dce4de]")} value={row.account} onChange={(event) => updateRow(setRows, index, { account: event.target.value.replace(/\D/g, "").slice(0, 10) })} />
                        {row.account === "1023456789" ? <span className="mt-1 block text-xs text-[#17803d]">Hamzah Ridwanullah Opemipo</span> : null}
                        {rowError[index] === "Couldn't verify Account number" || (row.account && row.account !== "1023456789") ? (
                          <span className="mt-1 flex items-center gap-1 text-xs text-[#d92d20]">
                            <EmpIcon name="alert" className="size-3.5" />
                            Couldn’t verify Account number
                          </span>
                        ) : null}
                      </label>
                      <label className="text-sm">
                        <span className="mb-1 block font-medium">Bank Name</span>
                        <EmpFieldSelect ariaLabel="Bank Name" value={row.bank} placeholder="Select a Bank" options={employeeBanks} onChange={(bank) => updateRow(setRows, index, { bank })} />
                      </label>
                    </div>
                  ) : null}
                  {rowError[index] && rowError[index] !== "Couldn't verify Account number" ? <p className="mt-2 text-xs text-[#d92d20]">{rowError[index]}</p> : null}
                </div>
              ))}
              <button type="button" className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#dce4de] text-sm" onClick={() => setRows((current) => [...current, emptyDraft()])}>
                <EmpIcon name="plus" />
                Add Another Employee
              </button>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button type="button" className="h-11 rounded-lg border border-[#dce4de]" onClick={() => setInviteOpen(false)}>Cancel</button>
                <button type="button" className="h-11 whitespace-nowrap rounded-lg bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={sendInvites}>{rows.length === 1 ? "Send invitation" : `Send ${rows.length} invitations`}</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function updateRow(setRows: React.Dispatch<React.SetStateAction<Draft[]>>, index: number, patch: Partial<Draft>) {
  setRows((current) => current.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
}

function RowMenu({ person, invited, onClose }: { person: Employee; invited: boolean; onClose: () => void }) {
  const href = invited ? `/employees/${person.id}?view=invitation` : `/employees/${person.id}`;
  return (
    <ul className="absolute right-4 z-20 mt-1 w-44 rounded-lg border border-[#e7e9e9] bg-white p-1 text-left text-sm shadow-lg">
      <li><Link href={href} className="block rounded px-3 py-2 hover:bg-[#f6f7f4]" onClick={onClose}>{invited ? "Invitation details" : "View profile"}</Link></li>
      <li><Link href={`/employees/${person.id}?edit=1`} className="block rounded px-3 py-2 hover:bg-[#f6f7f4]" onClick={onClose}>Edit employment</Link></li>
    </ul>
  );
}

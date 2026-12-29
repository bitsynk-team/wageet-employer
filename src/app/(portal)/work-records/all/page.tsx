"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { DateField, parsePortalDate } from "@/components/portal/date-field";
import { RecordBanner, RecordChip, RecordDialog, RecordFieldSelect, RecordHeading, RecordIcon, RecordSelect, workRecordCode } from "@/components/portal/records-ui";
import { usePortal } from "@/components/portal/store";
import { addedRecord, importedRecords, naira, pastRecord } from "@/lib/mock-data";
import type { WorkRecord } from "@/lib/types";
import { cn } from "cn";

const longMonths = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const submissions = [
  { name: "November work records.xlsx", period: "November 2026", submitted: "11 Nov 2026", records: 3, status: "Needs review", href: "/work-records/upload/review?file=november" },
  { name: "Operations payroll.csv", period: "November 2026", submitted: "10 Nov 2026", records: 3, status: "Confirmed", href: "/work-records/upload/submission?file=operations" },
  { name: "November correction", period: "November 2026", submitted: "9 Nov 2026", records: 1, status: "Confirmed", href: "/work-records/upload/submission?file=correction" },
];

export default function AllRecordsPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#646a6b]">Loading work records…</p>}>
      <RecordsDirectory />
    </Suspense>
  );
}

function RecordsDirectory() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const [tab, setTab] = useState<"records" | "submissions">("records");
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [status, setStatus] = useState("All statuses");
  const [sort, setSort] = useState("Newest first");
  const [selected, setSelected] = useState<WorkRecord | null>(null);
  const [correcting, setCorrecting] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [pastOpen, setPastOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [empty, setEmpty] = useState(false);
  const [notice, setNotice] = useState("");
  const posted = params.get("posted");

  useEffect(() => {
    setTab(params.get("view") === "submissions" ? "submissions" : "records");
    setQuery(params.get("q") ?? "");
    setStatus(params.get("status") === "Confirmed" || params.get("status") === "Corrected" ? params.get("status")! : "All statuses");
    setSort(params.get("sort") === "oldest" ? "Oldest first" : "Newest first");
    setAddOpen(params.get("add") === "1");
    setPastOpen(params.get("add") === "1" && params.get("past") === "1");
    setExportOpen(params.get("export") === "1");
    setEmpty(params.get("empty") === "1");
    const recordId = params.get("record");
    const extras = [
      ...(params.get("added") === "1" ? [addedRecord] : []),
      ...(posted === "contract" || posted === "1" ? importedRecords : []),
      ...(posted === "past" ? [pastRecord] : []),
    ];
    const record = recordId ? [...extras, ...portal.records].find((item) => item.id === recordId) ?? null : null;
    setSelected(record);
    setCorrecting(Boolean(record) && params.get("correct") === "1");
    if (posted === "past") setNotice("Past-period record confirmed. ₦3,000 posted to November for work on 30 October.");
    else if (posted === "contract") setNotice("2 records confirmed. ₦21,000 added across 2 employees. The duplicate was excluded.");
    else if (params.get("added") === "1") setNotice("1 record confirmed. Ada’s earnings increased by ₦12,000.");
    else setNotice("");
  }, [params, portal.records, posted]);

  const sourceRecords = empty ? [] : (() => {
    const extras = [
      ...(params.get("added") === "1" ? [addedRecord] : []),
      ...(posted === "contract" || posted === "1" ? importedRecords : []),
      ...(posted === "past" ? [pastRecord] : []),
    ];
    const seen = new Set(portal.records.map((record) => record.id));
    return [...extras.filter((record) => !seen.has(record.id)), ...portal.records];
  })();
  const rows = useMemo(() => {
    const filtered = sourceRecords.filter((record) => {
      const haystack = `${record.name} ${record.code}`.toLowerCase();
      if (query && !haystack.includes(query.toLowerCase()) && !`${record.code} · ${record.name}`.toLowerCase().includes(query.toLowerCase())) return false;
      if (status !== "All statuses" && record.status !== status) return false;
      return true;
    });
    return [...filtered].sort((a, b) => (sort === "Oldest first" ? a.iso.localeCompare(b.iso) : b.iso.localeCompare(a.iso)));
  }, [sourceRecords, query, sort, status]);

  const suggestions = useMemo(() => {
    const seen = new Set<string>();
    return sourceRecords.filter((record) => {
      const key = `${record.code} · ${record.name}`;
      if (seen.has(key)) return false;
      if (query && !`${record.name} ${record.code}`.toLowerCase().includes(query.toLowerCase())) return false;
      seen.add(key);
      return true;
    });
  }, [sourceRecords, query]);

  const submissionRows = posted === "contract" || params.get("posted") === "1"
    ? submissions.map((file) => file.name.startsWith("November work") ? { ...file, status: "Confirmed", href: "/work-records/upload/submission" } : file)
    : submissions;

  function showTab(next: "records" | "submissions") {
    setTab(next);
    router.replace(next === "submissions" ? "/work-records/all?view=submissions" : "/work-records/all");
  }

  function exportRows(kind: "csv" | "xlsx") {
    const recordsExport = tab === "records";
    const header = recordsExport
      ? ["Employee ID", "Employee", "Work date", "Hours", "Earnings", "Payroll period", "Status"]
      : ["Submission", "Payroll period", "Date submitted", "Records", "Status"];
    const body = recordsExport
      ? rows.map((record) => [record.code, record.name, record.date, record.hours, String(record.amount), "November 2026", record.status])
      : submissionRows.map((file) => [file.name, file.period, file.submitted, String(file.records), file.status]);
    const filename = recordsExport ? (kind === "csv" ? "work-records.csv" : "work-records.xlsx") : (kind === "csv" ? "work-record-submissions.csv" : "work-record-submissions.xlsx");
    if (kind === "csv") {
      download(filename, [header, ...body].map((line) => line.map((cell) => `"${cell}"`).join(",")).join("\n"), "text/csv");
    } else {
      const table = `<table><tr>${header.map((cell) => `<th>${cell}</th>`).join("")}</tr>${body.map((line) => `<tr>${line.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`;
      download(filename, table, "application/vnd.ms-excel");
    }
    setNotice(`${recordsExport ? "Work records" : "Submissions"} exported as ${kind === "csv" ? "CSV" : "Excel"}.`);
    setExportOpen(false);
  }

  const footer = tab === "submissions"
    ? `${submissionRows.length} records`
    : query
      ? "Matching records"
      : status === "Confirmed"
        ? "Confirmed records"
        : status === "Corrected"
          ? "Corrected records"
          : posted === "past" || posted === "contract" || posted === "1" || params.get("added") === "1" || rows.length !== 5
            ? `${rows.length} records`
            : "Work records";

  return (
    <div className="px-4 py-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <RecordHeading title="Work records" subtitle={posted === "past" ? "Past record posted to November." : "Review the work and earnings your organisation has submitted."} />
        <div className="flex flex-wrap gap-2">
          {empty ? null : (
            <>
              <button type="button" className="inline-flex h-9 items-center gap-2 rounded-[8px] border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#09090b]" onClick={() => setExportOpen(true)}>
                <RecordIcon name="download" />
                Export
              </button>
              <Link href="/work-records/upload" className="inline-flex h-9 items-center rounded-[8px] border border-[#e3e7e5] bg-white px-3 text-sm font-medium text-[#09090b]">
                Upload records
              </Link>
            </>
          )}
          <button type="button" className="inline-flex h-9 items-center gap-2 rounded-[8px] bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => { setAddOpen(true); setPastOpen(false); }}>
            <RecordIcon name="add" />
            Add record
          </button>
        </div>
      </div>

      <div className="mt-4 flex gap-6 border-b border-[#ececed] text-sm font-medium">
        <button type="button" className={cn("pb-2", tab === "records" ? "border-b-2 border-[#153a2b] text-[#09090b]" : "text-[#646a6b]")} onClick={() => showTab("records")}>All records</button>
        <button type="button" className={cn("pb-2", tab === "submissions" ? "border-b-2 border-[#153a2b] text-[#09090b]" : "text-[#646a6b]")} onClick={() => showTab("submissions")}>Submissions</button>
      </div>

      {tab === "records" ? (
        empty ? (
          <div className="mt-4 rounded-[10px] border border-[#e3e7e5] px-4 py-16 text-center">
            <span className="mx-auto inline-flex size-10 items-center justify-center rounded-xl bg-[#e1f4ef]">
              <RecordIcon name="file" />
            </span>
            <p className="mt-3 text-sm font-medium text-[#09090b]">No work records yet</p>
            <p className="mt-1 text-sm text-[#646a6b]">Submit a record or upload a spreadsheet to confirm employee earnings.</p>
            <button type="button" className="mt-4 inline-flex h-9 items-center rounded-[8px] bg-[#0f2a1f] px-3 text-sm font-medium text-white" onClick={() => setAddOpen(true)}>Add first record</button>
          </div>
        ) : (
          <>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-2">
                <RecordSelect ariaLabel="Sort by" icon="sort" value={sort} display="Sort by" options={["Newest first", "Oldest first"]} onChange={setSort} widthClass="w-auto min-w-[108px]" />
                <RecordSelect ariaLabel="Status" icon="filter" value={status} options={["All statuses", "Corrected", "Confirmed"]} onChange={setStatus} widthClass="w-auto min-w-[128px]" />
              </div>
              <div className="relative sm:w-[240px]">
                <RecordIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                <input
                  className="h-9 w-full rounded-[7px] border border-[#e3e7e5] bg-white pr-8 pl-9 text-sm outline-none placeholder:text-[#646a6b]"
                  placeholder="Search employee or ID"
                  value={query}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(event) => { setQuery(event.target.value); setSearchOpen(true); }}
                />
                {query ? <button type="button" aria-label="Clear search" className="absolute top-1/2 right-2 -translate-y-1/2 text-[#646a6b]" onClick={() => { setQuery(""); setSearchOpen(false); }}>×</button> : null}
                {searchOpen && suggestions.length > 0 ? (
                  <ul className="absolute z-20 mt-1 w-full rounded-lg border border-[#e3e7e5] bg-white p-1 shadow-lg">
                    {suggestions.slice(0, 5).map((record) => (
                      <li key={`${record.code}-${record.name}`}>
                        <button type="button" className="w-full rounded px-3 py-2 text-left text-sm hover:bg-[#f4f6f3]" onClick={() => { setQuery(`${record.code} · ${record.name}`); setSearchOpen(false); }}>
                          {record.name} · {record.code}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </div>
            {notice ? <RecordBanner>{notice}</RecordBanner> : null}
            <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
              <table className="w-full min-w-[760px] text-left text-[13px]">
                <thead>
                  <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                    {["Employee", "Employee ID", "Work date", "Hours", "Earnings", "Status", ""].map((heading) => <th key={heading || "go"} className="px-4 py-2 font-normal">{heading}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#646a6b]">No records match.</td>
                    </tr>
                  ) : rows.map((record) => (
                    <tr key={record.id} className="border-t border-dashed border-[#ececed]">
                      <td className="px-4 py-3 font-medium text-[#09090b]">{record.name}</td>
                      <td className="px-4 py-3">{record.code}</td>
                      <td className="px-4 py-3">{record.date}</td>
                      <td className="px-4 py-3">{record.hours}</td>
                      <td className="px-4 py-3">{naira(record.amount)}</td>
                      <td className="px-4 py-3"><RecordChip value={record.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" className="text-[#646a6b]" aria-label={`Open ${record.name}`} onClick={() => { setSelected(record); setCorrecting(false); }}>
                          <RecordIcon name="next" className="size-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )
      ) : (
        <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
          <table className="w-full min-w-[720px] text-left text-[13px]">
            <thead>
              <tr className="bg-[#f6f7f7] text-xs text-[#646a6b]">
                {["Submission", "Pay period", "Submitted", "Records", "Status", ""].map((heading) => <th key={heading || "go"} className="px-4 py-2 font-normal">{heading}</th>)}
              </tr>
            </thead>
            <tbody>
              {submissionRows.map((file) => (
                <tr key={file.name} className="border-t border-dashed border-[#ececed]">
                  <td className="px-4 py-3 font-medium"><Link href={file.href} className="text-[#09090b]">{file.name}</Link></td>
                  <td className="px-4 py-3">{file.period}</td>
                  <td className="px-4 py-3">{file.submitted}</td>
                  <td className="px-4 py-3">{file.records}</td>
                  <td className="px-4 py-3"><RecordChip value={file.status} /></td>
                  <td className="px-4 py-3 text-right"><Link href={file.href} aria-label={`Open ${file.name}`}><RecordIcon name="next" className="size-3.5" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {empty && tab === "records" ? null : (
        <p className="mt-4 flex items-center justify-between text-xs text-[#646a6b]">
          <span>{footer}</span>
          <span>Page 1 of 1</span>
        </p>
      )}

      {selected ? (
        <RecordDialog title={correcting ? "Correct work record" : "Work record"} subtitle={correcting ? "Save the adjustment to November. Payroll flags any settled excess." : `${portal.workspaceName} · Employer-submitted record`} onClose={() => { setSelected(null); setCorrecting(false); }} wide>
          {correcting ? (
            <CorrectForm record={selected} onClose={() => setCorrecting(false)} onSaved={() => { setNotice("Correction saved. November earnings updated."); setSelected(null); setCorrecting(false); }} />
          ) : (
            <>
              <dl className="divide-y divide-[#eef1ee] rounded-xl border border-[#e3e7e5] px-4 text-sm">
                <Line label="Employee" value={`${selected.name} · ${selected.code}`} />
                <Line label="Work date" value={selected.date} />
                <Line label="Confirmed hours" value={selected.hours} />
                <Line label="Confirmed earnings" value={naira(selected.amount)} />
                <Line label="Source" value={selected.source} />
                <Line label="Record status" value={selected.status} />
              </dl>
              <div className="mt-4 flex justify-end gap-2">
                <button type="button" className="h-9 rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm font-medium text-[#09090b]" onClick={() => setSelected(null)}>Close</button>
                <button type="button" className="h-9 rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => setCorrecting(true)}>Correct record</button>
              </div>
            </>
          )}
        </RecordDialog>
      ) : null}

      {addOpen ? <AddRecord past={pastOpen} onClose={() => { setAddOpen(false); setPastOpen(false); }} onSaved={() => { setAddOpen(false); setPastOpen(false); setNotice("1 record confirmed. Ada’s earnings increased by ₦12,000."); }} /> : null}
      {exportOpen ? <ExportDialog records={tab === "records"} onClose={() => setExportOpen(false)} onExport={exportRows} /> : null}
    </div>
  );
}

function AddRecord({ past: startPast, onClose, onSaved }: { past: boolean; onClose: () => void; onSaved: () => void }) {
  const portal = usePortal();
  const cycleDate = parsePortalDate(portal.payroll.end) ?? new Date(2026, 10, 30);
  const cycleMonth = longMonths[cycleDate.getMonth()];
  const cycleLabel = `${cycleMonth} ${cycleDate.getFullYear()}`;
  const employees = portal.employees.filter((person) => person.status !== "Invited");
  const [past, setPast] = useState(startPast);
  const [employeeId, setEmployeeId] = useState(startPast ? (portal.employees.find((person) => person.id === "fatima")?.id ?? employees[0]?.id ?? "") : (employees[0]?.id ?? ""));
  const [date, setDate] = useState(startPast ? "30 October 2026" : "11 November 2026");
  const [hours, setHours] = useState(startPast ? "2.0" : "8.0");
  const [amount, setAmount] = useState(startPast ? "3000" : "12000");
  const [error, setError] = useState("");
  const workDate = parsePortalDate(date);
  const workMonth = workDate ? longMonths[workDate.getMonth()] : "October";
  const options = employees.map((person) => `${person.name} · ${workRecordCode(person.id, person.code)}`);
  const selected = employees.find((person) => person.id === employeeId);
  const selectedLabel = selected ? `${selected.name} · ${workRecordCode(selected.id, selected.code)}` : options[0] ?? "";

  function openPast() {
    setPast(true);
    setEmployeeId(portal.employees.find((person) => person.id === "fatima")?.id ?? employees[0]?.id ?? "");
    setDate("30 October 2026");
    setHours("2.0");
    setAmount("3000");
    setError("");
  }

  function save() {
    const message = portal.addRecord({ employeeId, date, hours, amount: Number(amount) });
    if (message) { setError(message); return; }
    onSaved();
  }

  return (
    <RecordDialog title={past ? "Add a past-period record" : "Add work record"} subtitle={past ? "Use the original work date and the current open payroll period." : `${portal.workspaceName} · ${cycleLabel}`} onClose={onClose} wide>
      <label className="block text-sm">
        <span className="mb-1.5 block font-medium text-[#09090b]">Employee</span>
        <RecordFieldSelect ariaLabel="Employee" value={selectedLabel} options={options} onChange={(value) => {
          const person = employees.find((item) => `${item.name} · ${workRecordCode(item.id, item.code)}` === value);
          if (person) setEmployeeId(person.id);
        }} />
      </label>
      <div className="mt-4 block text-sm">
        <span className="mb-1.5 block font-medium text-[#09090b]">{past ? "Original work date" : "Work date"}</span>
        <DateField format="full" value={date} onChange={setDate} />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-[#09090b]">Confirmed hours</span>
          <input className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3 outline-none" value={hours} onChange={(event) => setHours(event.target.value)} />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-[#09090b]">{past ? "Earnings (NGN)" : "Earned amount (NGN)"}</span>
          <input className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3 outline-none" inputMode="numeric" value={amount ? Number(amount).toLocaleString("en-NG") : ""} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} />
        </label>
      </div>
      <RecordBanner>{past ? `${workMonth} is frozen. This record posts to ${cycleMonth} and retains its ${workMonth} work date.` : "Review the amount before adding it to this employee’s earnings."}</RecordBanner>
      {error ? <p className="mt-2 text-xs text-[#d92d20]">{error}</p> : null}
      {past ? null : <button type="button" className="mt-3 text-sm font-medium text-[#1a6849]" onClick={openPast}>Add a past-period record</button>}
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="h-9 rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm font-medium text-[#09090b]" onClick={past ? () => { setPast(false); setEmployeeId(employees[0]?.id ?? ""); setDate("11 November 2026"); setHours("8.0"); setAmount("12000"); setError(""); } : onClose}>{past ? "Back" : "Cancel"}</button>
        <button type="button" className="h-9 rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={save}>{past ? "Post record" : "Save record"}</button>
      </div>
    </RecordDialog>
  );
}

function CorrectForm({ record, onClose, onSaved }: { record: WorkRecord; onClose: () => void; onSaved: () => void }) {
  const portal = usePortal();
  const [hours, setHours] = useState(record.hours === "8.0" ? "7.0" : record.hours);
  const [amount, setAmount] = useState(String(record.amount === 12000 ? 10500 : record.amount));
  const [reason, setReason] = useState("Work hours revised in payroll records");
  return (
    <div>
      <dl className="divide-y divide-[#eef1ee] rounded-xl border border-[#e3e7e5] px-4 text-sm">
        <Line label="Employee" value={`${record.name} · ${record.code}`} />
        <Line label="Work date" value={record.date} />
        <Line label="Previously confirmed" value={`${record.hours} hours · ${naira(record.amount)}`} />
      </dl>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-[#09090b]">Revised hours</span>
          <input className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3 outline-none" value={hours} onChange={(event) => setHours(event.target.value)} />
        </label>
        <label className="text-sm">
          <span className="mb-1.5 block font-medium text-[#09090b]">Revised earnings</span>
          <span className="flex h-11 items-center rounded-lg border border-[#e3e7e5] px-3">
            <span className="text-sm text-[#646a6b]">₦</span>
            <input className="h-full w-full bg-transparent pl-1 outline-none" inputMode="numeric" value={amount ? Number(amount).toLocaleString("en-NG") : ""} onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))} />
          </span>
        </label>
      </div>
      <label className="mt-4 block text-sm">
        <span className="mb-1.5 block font-medium text-[#09090b]">Reason for correction</span>
        <input className="h-11 w-full rounded-lg border border-[#e3e7e5] px-3 outline-none" value={reason} onChange={(event) => setReason(event.target.value)} />
      </label>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="h-9 rounded-[8px] border border-[#e3e7e5] bg-white px-4 text-sm font-medium text-[#09090b]" onClick={onClose}>Cancel</button>
        <button type="button" className="h-9 rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => { portal.correctRecord(record.id, { hours, amount: Number(amount) }); onSaved(); }}>Save changes</button>
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <dt className="text-[#646a6b]">{label}</dt>
      <dd className="text-right font-medium text-[#09090b]">{value}</dd>
    </div>
  );
}

function ExportDialog({ records, onClose, onExport }: { records: boolean; onClose: () => void; onExport: (kind: "csv" | "xlsx") => void }) {
  const [format, setFormat] = useState<"csv" | "xlsx">("csv");
  const filename = records ? (format === "csv" ? "work-records.csv" : "work-records.xlsx") : (format === "csv" ? "work-record-submissions.csv" : "work-record-submissions.xlsx");
  return (
    <RecordDialog title={records ? "Export work records" : "Export submissions"} onClose={onClose}>
      <p className="text-sm font-medium text-[#09090b]">File format</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {([["csv", "CSV (.csv)"], ["xlsx", "Excel (.xlsx)"]] as const).map(([value, label]) => (
          <button key={value} type="button" className={cn("h-11 rounded-lg border px-3 text-sm", format === value ? "border-[#0f2a1f] bg-[#0f2a1f] font-medium text-white" : "border-[#e3e7e5] text-[#646a6b]")} onClick={() => setFormat(value)}>{label}</button>
        ))}
      </div>
      <p className="mt-4 text-sm font-medium text-[#09090b]">File name</p>
      <p className="mt-1 text-sm text-[#646a6b]">{filename}</p>
      <p className="mt-4 text-sm font-medium text-[#09090b]">Included columns</p>
      <p className="mt-1 text-sm text-[#646a6b]">{records ? "Employee ID, employee name, work date, hours, earnings, payroll period and record status" : "Submission, payroll period, date submitted, record count and status"}</p>
      <div className="mt-4 flex justify-end gap-2">
        <button type="button" className="h-9 rounded-[8px] border border-[#e3e7e5] px-4 text-sm" onClick={onClose}>Cancel</button>
        <button type="button" className="h-9 rounded-[8px] bg-[#0f2a1f] px-4 text-sm font-medium text-white" onClick={() => onExport(format)}>{format === "csv" ? "Export CSV" : "Export Excel"}</button>
      </div>
    </RecordDialog>
  );
}

function download(filename: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MemberSearch } from "@/components/portal/member-search";
import { DialogActions, MailIcon, MemberRow, TrashIcon, dangerButton, primaryButton, quietButton } from "@/components/portal/role-dialogs";
import {
  RoleAvatar,
  RoleBanner,
  RoleChip,
  RoleError,
  RoleIcon,
  RoleNote,
  RoleSelect,
  assignableRoles,
  rolePrimaryButton,
  roleQuietButton,
  workspaceRoles,
} from "@/components/portal/roles-ui";
import { Modal } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";

const tabs = [
  { id: "Roles", href: "/roles" },
  { id: "Team members", href: "/roles?tab=team" },
  { id: "Permissions", href: "/roles?tab=permissions" },
] as const;

export default function RolesPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#53675e]">Loading roles…</p>}>
      <RolesContent />
    </Suspense>
  );
}

function RolesContent() {
  const portal = usePortal();
  const router = useRouter();
  const params = useSearchParams();
  const tabParam = params.get("tab");
  const tab = tabParam === "team" ? "Team members" : tabParam === "permissions" ? "Permissions" : "Roles";
  const [inviteOpen, setInviteOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportData, setExportData] = useState<"Roles" | "Team members">("Roles");
  const [exportFormat, setExportFormat] = useState("CSV (.csv)");
  const [dataOpen, setDataOpen] = useState(false);
  const [prepared, setPrepared] = useState("");
  const [inviteNotice, setInviteNotice] = useState("");
  const [manageId, setManageId] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [invite, setInvite] = useState({ email: "", employeeId: "", roleId: "people" });
  const [error, setError] = useState("");
  const [nextRole, setNextRole] = useState("");
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [approverOpen, setApproverOpen] = useState(false);
  const [pendingApprover, setPendingApprover] = useState<"Shai Hulud" | "Bola Adebayo" | null>(null);
  const member = portal.team.find((item) => item.id === manageId);
  const removing = portal.team.find((item) => item.id === removeId);
  const rolesForInvite = assignableRoles(portal.roles);
  const inviteRoleName = rolesForInvite.find((role) => role.id === invite.roleId)?.name ?? rolesForInvite[0]?.name ?? "People operations";
  const manageRoleName = rolesForInvite.find((role) => role.id === nextRole)?.name ?? rolesForInvite[0]?.name ?? "";
  const firstTeam = portal.team.length === 1 && portal.team[0]?.roleId === "owner";
  const bolaApprover = portal.approver === "Bola Adebayo";

  useEffect(() => {
    const teamMode = params.get("team");
    if (teamMode === "first") portal.applyUiReview({ rolesTeam: "first", approver: "Shai Hulud" });
    else if (params.get("pending") === "1" || params.get("manage") === "kelechi" || params.get("resent") === "1" || params.get("cancelled") === "1") {
      portal.applyUiReview({ rolesTeam: "pending" });
    } else if (params.get("rolesTeam") === "default") portal.applyUiReview({ rolesTeam: "default" });

    if (params.get("approver") === "bola") portal.applyUiReview({ approver: "Bola Adebayo" });
    if (params.get("approver") === "shai") portal.applyUiReview({ approver: "Shai Hulud" });

    setExportOpen(params.get("export") === "1");
    setExportData(params.get("data") === "team" || tab === "Team members" ? "Team members" : "Roles");
    setExportFormat(params.get("format") === "excel" ? "Excel (.xlsx)" : "CSV (.csv)");
    setPrepared(params.get("exported") === "1" ? "Export prepared" : "");
    setInviteOpen(params.get("invite") === "1");
    setRoleMenuOpen(params.get("roles") === "1");
    setInvite({
      email: params.get("error") === "duplicate" ? "ngozi.eze@acmefoods.com" : "",
      employeeId: params.get("error") === "duplicate" ? "ngozi" : "",
      roleId: params.get("role") === "payroll" ? "payroll" : "people",
    });
    setError(params.get("error") === "required" ? "Enter a work email to send the invitation." : params.get("error") === "duplicate" ? "This email already has access or a pending invitation." : "");
    setManageId(params.get("manage"));
    setRemoveId(params.get("remove"));
    setNextRole(params.get("manage") === "kelechi" ? "accountant" : params.get("manage") === "mariam" ? "payroll" : "people");
    setApproverOpen(params.get("approver") === "1" && params.get("confirm") !== "bola" && params.get("confirm") !== "shai");
    setPendingApprover(params.get("confirm") === "bola" ? "Bola Adebayo" : params.get("confirm") === "shai" ? "Shai Hulud" : null);
    setInviteNotice(params.get("pending") === "1" ? "Invitation sent to kelechi.okafor@acmefoods.com" : params.get("resent") === "1" ? "Invitation resent." : params.get("cancelled") === "1" ? "Invitation cancelled." : "");
  }, [params, tab]);

  function download() {
    const teamExport = exportData === "Team members";
    const header = teamExport ? ["Name", "Email", "Role", "Status"] : ["Role", "Kind", "Members", "Description"];
    const body = teamExport
      ? portal.team.map((item) => [item.name, item.email, portal.roles.find((role) => role.id === item.roleId)?.name ?? "", item.status])
      : workspaceRoles(portal.roles).map((item) => [item.name, item.kind, String(portal.team.filter((person) => person.roleId === item.id && person.status === "Active").length), item.description]);
    const csv = [header, ...body].map((line) => line.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(",")).join("\n");
    const excel = `<table><tr>${header.map((cell) => `<th>${cell}</th>`).join("")}</tr>${body.map((line) => `<tr>${line.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`;
    const spreadsheet = exportFormat.startsWith("Excel");
    const blob = new Blob([spreadsheet ? excel : csv], { type: spreadsheet ? "application/vnd.ms-excel" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = spreadsheet ? `Acme-Foods-${exportData === "Roles" ? "roles" : "team"}.xlsx` : `Acme-Foods-${exportData === "Roles" ? "roles" : "team"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportOpen(false);
    setPrepared("Export prepared");
  }

  function sendInvite() {
    if (!invite.email.trim() && !invite.employeeId) {
      setError("Enter a work email to send the invitation.");
      return;
    }
    const message = portal.inviteMember(invite);
    if (message) {
      setError(message === "Choose an onboarded employee from your company." && !invite.email.trim() ? "Enter a work email to send the invitation." : message);
      return;
    }
    setInviteOpen(false);
    setInviteNotice(`Invitation sent to ${invite.email}.`);
    setInvite({ ...invite, email: "", employeeId: "" });
  }

  return (
    <div className="px-4 py-5 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">Roles & permissions</h1>
          <p className="mt-1 text-sm text-[#53675e]">Manage who can use your employer portal and what they can do.</p>
        </div>
        <div className="flex gap-2">
          {tab === "Permissions" ? null : (
            <button type="button" onClick={() => { setExportData(tab === "Team members" ? "Team members" : "Roles"); setExportOpen(true); }} className={roleQuietButton}>
              <RoleIcon name="download" />
              Export
            </button>
          )}
          {tab === "Roles" ? (
            <Link href="/roles/new" className={rolePrimaryButton}>
              <RoleIcon name="plus" />
              Create role
            </Link>
          ) : null}
          {tab === "Team members" ? (
            <button type="button" onClick={() => { setError(""); setInvite({ email: "", employeeId: "", roleId: rolesForInvite[0]?.id ?? "people" }); setInviteOpen(true); }} className={rolePrimaryButton}>
              <RoleIcon name="plus" />
              Invite member
            </button>
          ) : null}
          {tab === "Permissions" ? (
            <Link href="/roles/permissions/new" className={rolePrimaryButton}>
              <RoleIcon name="plus" />
              Create permission set
            </Link>
          ) : null}
        </div>
      </div>

      <div className="mt-5 flex gap-6 border-b border-[#dfe5df]">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => router.replace(item.href)}
            className={`-mb-px border-b-2 pb-2 text-[15px] ${tab === item.id ? "border-[#216746] font-semibold text-[#112c23]" : "border-transparent font-normal text-[#53675e]"}`}
          >
            {item.id}
          </button>
        ))}
      </div>

      <section className="mt-5 flex flex-col gap-4 rounded-[10px] bg-[#f4f6f3] px-4 py-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 items-center gap-3 lg:w-[280px]">
          <span className="inline-flex size-[42px] items-center justify-center rounded-[10px] bg-[#e7f2e8]">
            <RoleIcon name="shield" className="size-[22px]" />
          </span>
          <div>
            <p className="text-sm font-medium text-[#112c23]">Payroll approver</p>
            <p className="text-sm text-[#53675e]">{portal.approver} · {bolaApprover ? "Finance admin" : "Workspace owner"}</p>
          </div>
        </div>
        <div className="hidden h-10 w-px bg-[#dfe5df] lg:block" />
        <div className="min-w-0 flex-1 text-sm text-[#53675e]">
          {bolaApprover ? (
            <>
              <p>Bola Adebayo is now the sole payroll approver.</p>
              <p>This change applies to unapproved runs. Previous approvals stay in place.</p>
            </>
          ) : firstTeam ? (
            <>
              <p>Only this person can approve salary payments.</p>
              <p>Invite an administrator before reassigning payroll approval.</p>
            </>
          ) : (
            <>
              <p>Only this person can approve salary payments.</p>
              <p>Only the workspace owner can reassign approval. Roles do not grant it.</p>
            </>
          )}
        </div>
        <button type="button" className={roleQuietButton} onClick={() => setApproverOpen(true)}>Change approver</button>
      </section>

      {tab === "Roles" ? (
        <section className="mt-6">
          <h2 className="text-[19px] font-semibold text-[#112c23]">Workspace roles</h2>
          <p className="mt-1 text-sm text-[#53675e]">Select a role to see its members and permissions.</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {workspaceRoles(portal.roles).map((role) => {
              const count = portal.team.filter((person) => person.roleId === role.id && person.status === "Active").length;
              const icon = role.id === "people" ? "users" : role.id === "payroll" ? "calendar" : "shield";
              const tile = role.id === "people" ? "bg-[#fcf3dd]" : "bg-[#e7f2e8]";
              return (
                <Link key={role.id} href={`/roles/${role.id}`} className="rounded-[12px] border border-[#dfe5df] bg-white p-5 hover:bg-[#f8f8f8]">
                  <span className="flex items-start justify-between">
                    <span className={`inline-flex size-[42px] items-center justify-center rounded-[10px] ${tile}`}>
                      <RoleIcon name={icon} className="size-[22px]" />
                    </span>
                    <RoleChip value={role.kind} />
                  </span>
                  <span className="mt-4 block text-[20px] font-semibold leading-7 text-[#112c23]">{role.name}</span>
                  <span className="mt-1 block text-sm text-[#53675e]">{role.description}</span>
                  <span className="mt-4 flex items-center justify-between border-t border-[#dfe5df] pt-3 text-[13px] font-medium text-[#53675e]">
                    <span className="inline-flex items-center gap-1.5">
                      <RoleIcon name={role.id === "owner" ? "lock" : "users-sm"} className="size-[15px]" />
                      {count} member{count === 1 ? "" : "s"}
                    </span>
                    <RoleIcon name="right" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {tab === "Team members" ? (
        <section className="mt-6">
          <h2 className="text-[19px] font-semibold text-[#112c23]">Team members</h2>
          <p className="mt-1 text-sm text-[#53675e]">{`Administrators and outstanding invitations for ${portal.workspaceName}.`}</p>
          <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap rounded-[12px] border border-[#dfe5df]">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="bg-[#f4f6f3] text-xs text-[#53675e]">{["Administrator", "Role", "Status", "Action"].map((heading) => <th key={heading} className="px-4 py-2.5 font-medium">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {portal.team.map((person) => (
                  <tr key={person.id} className="border-t border-[#dfe5df]">
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-3">
                        <RoleAvatar initials={person.initials} />
                        <span>
                          <span className="block font-medium text-[#112c23]">{person.name}</span>
                          <span className="block text-xs text-[#53675e]">{person.email}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#112c23]">{portal.roles.find((role) => role.id === person.roleId)?.name}</td>
                    <td className="px-4 py-3"><RoleChip value={person.status} /></td>
                    <td className="px-4 py-3">
                      {person.roleId === "owner" ? (
                        <span className="inline-flex items-center gap-1.5 text-sm text-[#53675e]"><RoleIcon name="lock" className="size-[15px]" />Owner</span>
                      ) : person.roleId === "finance" ? (
                        <button type="button" className="h-8 rounded-[7px] border border-[#dfe5df] px-3 text-sm text-[#112c23]" onClick={() => setApproverOpen(true)}>Approval</button>
                      ) : (
                        <button type="button" className="h-8 rounded-[7px] border border-[#dfe5df] px-3 text-sm text-[#112c23]" onClick={() => { setManageId(person.id); setNextRole(person.roleId); setError(""); }}>Manage</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {tab === "Permissions" ? (
        <section className="mt-6">
          <h2 className="text-[19px] font-semibold text-[#112c23]">Custom permission sets</h2>
          <p className="mt-1 text-sm text-[#53675e]">Group Wageet actions once, then assign the set to any custom role.</p>
          <div className="mt-4 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap rounded-[12px] border border-[#dfe5df]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-[#f4f6f3] text-xs text-[#53675e]">{["Permission set", "Included actions", "Assigned to", "Action"].map((heading) => <th key={heading} className="px-4 py-2.5 font-medium">{heading}</th>)}</tr>
              </thead>
              <tbody>
                {portal.permissionSets.map((item) => {
                  const assigned = item.assignedRoleIds.map((id) => portal.roles.find((role) => role.id === id)?.name).filter(Boolean);
                  return (
                    <tr key={item.id} className="border-t border-[#dfe5df]">
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-3">
                          <span className="inline-flex size-[38px] items-center justify-center rounded-[8px] bg-[#e7f2e8]"><RoleIcon name="file" className="size-5" /></span>
                          <span className="font-medium text-[#112c23]">{item.name}</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-[#53675e]">{item.actions.length} action{item.actions.length === 1 ? "" : "s"}</td>
                      <td className="px-4 py-3 text-[#53675e]">{assigned.length ? assigned.join(", ") : "No roles"}</td>
                      <td className="px-4 py-3">
                        <Link href={`/roles/permissions/${item.id}`} className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-[#dfe5df] px-3 text-sm text-[#112c23]">
                          <RoleIcon name="edit" />
                          Edit set
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <aside className="mt-4 rounded-[12px] bg-[#f4f6f3] p-4">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-[#112c23]"><RoleIcon name="shield-sm" className="size-5" />How permissions work</h2>
            <p className="mt-2 text-sm text-[#53675e]">Wageet defines the actions available in each portal area. An owner can group these actions into a permission set and assign it to a role.</p>
          </aside>
        </section>
      ) : null}

      {prepared ? <RoleBanner onClose={() => setPrepared("")}>{prepared}</RoleBanner> : null}
      {inviteNotice ? <RoleBanner onClose={() => setInviteNotice("")}>{inviteNotice}</RoleBanner> : null}

      <Modal sheet open={exportOpen} title="Export data" description="Download the full list for this workspace." onClose={() => setExportOpen(false)}>
        <div className="relative flex items-center justify-between gap-4 text-sm">
          <span className="font-medium text-[#112c23]">Data</span>
          <button type="button" className="text-[#112c23]" onClick={() => setDataOpen((open) => !open)}>{exportData}</button>
          {dataOpen ? (
            <ul className="absolute top-8 right-0 z-20 min-w-[160px] rounded-[8px] border border-[#dfe5df] bg-white p-1 shadow-[0px_8px_24px_rgba(17,44,35,0.12)]">
              {(["Roles", "Team members"] as const).map((item) => (
                <li key={item}>
                  <button type="button" className={`flex h-9 w-full items-center justify-between rounded-[5px] px-3 text-left text-sm ${exportData === item ? "bg-[#e7f2e8]" : ""}`} onClick={() => { setExportData(item); setDataOpen(false); }}>
                    {item}
                    {exportData === item ? <RoleIcon name="check" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="mt-4 border-t border-[#dfe5df] pt-4">
          <p className="text-sm font-medium text-[#112c23]">File format</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            {["CSV (.csv)", "Excel (.xlsx)"].map((item) => (
              <button key={item} type="button" onClick={() => setExportFormat(item)} className="flex h-[49px] items-center gap-3 rounded-lg border border-[#dfe5df] bg-white px-3 text-left text-sm text-[#112c23]">
                <span className="inline-flex size-[17px] items-center justify-center rounded-full border border-[#dfe5df]">{exportFormat === item ? <span className="size-[11px] rounded-full bg-[#216746]" /> : null}</span>
                {item}
              </button>
            ))}
          </div>
        </div>
        <DialogActions>
          <button type="button" className={quietButton} onClick={() => setExportOpen(false)}>Cancel</button>
          <button type="button" className={primaryButton} onClick={download}><RoleIcon name="download-white" />Export</button>
        </DialogActions>
      </Modal>

      <Modal sheet open={inviteOpen} title="Invite member" description={`Send an administrator an invitation to ${portal.workspaceName}.`} onClose={() => setInviteOpen(false)}>
        <form onSubmit={(event) => { event.preventDefault(); sendInvite(); }}>
          <MemberSearch
            employees={portal.employees}
            query={invite.email}
            selectedId={invite.employeeId}
            onQuery={(email) => { setInvite((current) => ({ ...current, email })); setError(""); }}
            onSelect={(person) => setInvite((current) => ({ ...current, employeeId: person?.id ?? "", email: person?.email ?? current.email }))}
          />
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-medium text-[#112c23]">Role</p>
            <RoleSelect
              ariaLabel="Role"
              value={inviteRoleName}
              options={rolesForInvite.map((role) => role.name)}
              defaultOpen={roleMenuOpen}
              onChange={(name) => setInvite((current) => ({ ...current, roleId: rolesForInvite.find((role) => role.name === name)?.id ?? current.roleId }))}
            />
          </div>
          {error ? <RoleError>{error}</RoleError> : <RoleNote>The invitation grants access to this workspace only.</RoleNote>}
          <DialogActions>
            <button type="button" className={quietButton} onClick={() => setInviteOpen(false)}>Cancel</button>
            <button type="submit" className={primaryButton}><RoleIcon name="mail-white" />Send invitation</button>
          </DialogActions>
        </form>
      </Modal>

      <Modal sheet open={Boolean(member) && !removing} title="Manage member" description="Update this administrator’s role or remove their portal access." onClose={() => setManageId(null)}>
        {member ? (
          <div>
            <MemberRow name={member.name} />
            <div className="mt-4">
              <p className="mb-1.5 text-sm font-medium text-[#112c23]">Role</p>
              <RoleSelect
                ariaLabel="Role"
                value={manageRoleName}
                options={rolesForInvite.map((role) => role.name)}
                defaultOpen={roleMenuOpen}
                onChange={(name) => setNextRole(rolesForInvite.find((role) => role.name === name)?.id ?? nextRole)}
              />
            </div>
            {error ? <RoleError>{error}</RoleError> : null}
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className={quietButton} onClick={() => setRemoveId(member.id)}><TrashIcon />Remove access</button>
              {member.status === "Invited" ? <button type="button" className={quietButton} onClick={() => { portal.resendInvite(member.id); setManageId(null); setInviteNotice("Invitation resent."); }}><MailIcon />Resend invite</button> : null}
            </div>
            <DialogActions>
              <button type="button" className={quietButton} onClick={() => setManageId(null)}>Cancel</button>
              <button type="button" className={primaryButton} onClick={() => { portal.updateMember(member.id, nextRole); setManageId(null); }}>Save changes</button>
            </DialogActions>
          </div>
        ) : null}
      </Modal>
      <Modal sheet open={Boolean(removing)} title="Remove access" description="This administrator will lose access to the employer portal." onClose={() => setRemoveId(null)}>
        {removing ? (
          <div>
            <MemberRow name={removing.name} />
            <DialogActions>
              <button type="button" className={quietButton} onClick={() => setRemoveId(null)}>Keep access</button>
              <button type="button" className={dangerButton} onClick={() => { portal.removeMember(removing.id); setRemoveId(null); setManageId(null); setInviteNotice(removing.status === "Invited" ? "Invitation cancelled." : "Access removed."); }}>Remove access</button>
            </DialogActions>
          </div>
        ) : null}
      </Modal>
      <Modal sheet open={approverOpen} title="Choose the payroll approver" description="Choose one administrator. The current approver is marked with a tick." onClose={() => setApproverOpen(false)}>
        <div className="space-y-2">
          {([
            ["Shai Hulud", "Workspace owner"],
            ["Bola Adebayo", "Finance admin"],
          ] as const).map(([name, role]) => {
            const current = portal.approver === name;
            return (
              <button
                key={name}
                type="button"
                className={`flex w-full items-center justify-between rounded-[10px] border px-3 py-3 text-left ${current ? "border-[#dfe5df] bg-[#e7f2e8]" : "border-[#dfe5df] bg-white"}`}
                onClick={() => { if (current) { setApproverOpen(false); return; } setApproverOpen(false); setPendingApprover(name); }}
              >
                <span>
                  <span className="block text-sm font-medium text-[#112c23]">{name}</span>
                  <span className="block text-xs text-[#53675e]">{role}</span>
                </span>
                {current ? <RoleIcon name="check" /> : <RoleIcon name="left" />}
              </button>
            );
          })}
        </div>
      </Modal>
      <Modal sheet open={Boolean(pendingApprover)} title="Change payroll approver?" description="This change applies to runs awaiting approval. Previously approved salary payments stay unchanged." onClose={() => setPendingApprover(null)}>
        <div className="space-y-2">
          <div className="rounded-[10px] border border-[#dfe5df] px-3 py-3">
            <p className="text-sm font-medium text-[#112c23]">{portal.approver}</p>
            <p className="text-xs text-[#53675e]">Current approver · Approval access ends</p>
          </div>
          <div className="flex items-center justify-between rounded-[10px] bg-[#e7f2e8] px-3 py-3">
            <span>
              <span className="block text-sm font-medium text-[#112c23]">{pendingApprover}</span>
              <span className="block text-xs text-[#53675e]">New approver · Only this person can approve</span>
            </span>
            <RoleIcon name="check" />
          </div>
        </div>
        <DialogActions>
          <button type="button" className={quietButton} onClick={() => setPendingApprover(null)}>Cancel</button>
          <button type="button" className={primaryButton} onClick={() => {
            if (!pendingApprover) return;
            portal.setApprover(pendingApprover);
            setPendingApprover(null);
          }}>Confirm change</button>
        </DialogActions>
      </Modal>
    </div>
  );
}

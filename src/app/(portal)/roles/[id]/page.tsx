"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { roleAreas } from "@/lib/role-areas";
import { MemberSearch } from "@/components/portal/member-search";
import { DialogActions, MailIcon, MemberRow, TrashIcon, dangerButton, primaryButton, quietButton } from "@/components/portal/role-dialogs";
import { RoleAvatar, RoleChip, RoleError, RoleIcon, RoleNote, RoleSelect, assignableRoles } from "@/components/portal/roles-ui";
import { Modal } from "@/components/portal/ui";
import { usePortal } from "@/components/portal/store";

export default function RoleDetailPage() {
  return (
    <Suspense fallback={<p className="p-6 text-sm text-[#53675e]">Loading role…</p>}>
      <RoleDetailContent />
    </Suspense>
  );
}

function RoleDetailContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const params = useSearchParams();
  const portal = usePortal();
  const role = portal.roles.find((item) => item.id === id);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [inviteRoleId, setInviteRoleId] = useState(id);
  const [error, setError] = useState("");
  const [manageId, setManageId] = useState<string | null>(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [nextRole, setNextRole] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [emptyMembers, setEmptyMembers] = useState(false);

  useEffect(() => {
    if (params.get("pending") === "1") portal.applyUiReview({ rolesTeam: "pending" });
    setInviteOpen(params.get("invite") === "1");
    setDeleteOpen(params.get("delete") === "1");
    setManageId(params.get("manage"));
    setRemoveId(params.get("remove"));
    setRoleMenuOpen(params.get("roles") === "1");
    setEmptyMembers(params.get("empty") === "1");
    setInviteRoleId(id);
    const managed = portal.team.find((person) => person.id === params.get("manage"));
    setNextRole(params.get("manage") === "kelechi" ? "accountant" : managed?.roleId ?? id);
  }, [params, id]);

  if (!role) {
    return <div className="px-4 py-6 text-sm text-[#53675e]">That role is not in this workspace. <Link className="font-medium text-[#112c23]" href="/roles">All roles</Link></div>;
  }

  const members = emptyMembers ? [] : portal.team.filter((person) => person.roleId === role.id);
  const activeCount = members.filter((person) => person.status === "Active").length;
  const member = members.find((person) => person.id === manageId) ?? portal.team.find((person) => person.id === manageId);
  const removing = portal.team.find((person) => person.id === removeId);
  const rolesForInvite = assignableRoles(portal.roles);
  const inviteRoleName = rolesForInvite.find((item) => item.id === inviteRoleId)?.name ?? role.name;
  const manageRoleName = rolesForInvite.find((item) => item.id === nextRole)?.name ?? "";
  const blocked = members.length > 0;

  return (
    <div className="px-4 py-5 sm:px-6">
      <h1 className="text-[25px] font-semibold leading-9 text-[#112c23]">{role.name}</h1>
      <p className="mt-1 max-w-2xl text-sm text-[#53675e]">{role.description}</p>
      <div className="mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <section className="rounded-[12px] border border-[#dfe5df] p-4">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row">
              <div>
                <h2 className="font-semibold text-[#112c23]">Members</h2>
                <p className="text-sm text-[#53675e]">{activeCount} member{activeCount === 1 ? "" : "s"}</p>
              </div>
              {role.id === "owner" ? null : (
                <button type="button" onClick={() => { setError(""); setEmail(""); setEmployeeId(""); setInviteRoleId(role.id); setInviteOpen(true); }} className="inline-flex h-[38px] items-center gap-2 rounded-[7px] border border-[#dfe5df] px-3 text-sm text-[#112c23]">
                  <RoleIcon name="plus-dark" />
                  Invite member
                </button>
              )}
            </div>
            {members.length === 0 ? <p className="mt-4 text-sm text-[#53675e]">No members yet. Invite an administrator to use this role in {portal.workspaceName}.</p> : (
              <div className="mt-3 max-w-full overflow-x-auto overscroll-x-contain [&_th]:whitespace-nowrap">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead><tr className="bg-[#f4f6f3] text-xs text-[#53675e]"><th className="px-3 py-2 font-medium">Administrator</th><th className="px-3 py-2 font-medium">Status</th><th /></tr></thead>
                  <tbody>
                    {members.map((person) => (
                      <tr key={person.id} className="border-t border-[#dfe5df]">
                        <td className="px-3 py-3">
                          <span className="flex items-center gap-3">
                            <RoleAvatar initials={person.initials} />
                            <span><span className="block font-medium text-[#112c23]">{person.name}</span><span className="block text-xs text-[#53675e]">{person.email}</span></span>
                          </span>
                        </td>
                        <td className="px-3 py-3"><RoleChip value={person.status} /></td>
                        <td className="px-3 py-3 text-right">
                          {person.roleId === "owner" ? <RoleIcon name="lock" className="ml-auto size-[15px]" /> : (
                            <button type="button" className="h-8 rounded-[7px] border border-[#dfe5df] px-3 text-sm" onClick={() => { setManageId(person.id); setNextRole(person.roleId); }}>Manage</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          {role.id === "owner" ? null : (
            <section className="flex flex-col items-start justify-between gap-3 rounded-[12px] bg-[#f4f6f3] px-4 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-semibold text-[#112c23]">Delete role</h2>
                <p className="text-sm text-[#53675e]">The role must have no members or pending invitations.</p>
              </div>
              <button type="button" className="inline-flex h-[38px] items-center gap-2 rounded-[7px] border border-[#dfe5df] bg-white px-3 text-sm text-[#112c23]" onClick={() => setDeleteOpen(true)}>
                <RoleIcon name="trash" />
                Delete role
              </button>
            </section>
          )}
        </div>
        <section className="rounded-[12px] border border-[#dfe5df] p-4">
          <h2 className="font-semibold text-[#112c23]">Permissions</h2>
          <p className="mt-1 text-sm text-[#53675e]">{role.id === "owner" ? "The owner assigns one person to approve payroll." : "Payroll approval is assigned to one person, separately."}</p>
          <ul className="mt-3 divide-y divide-[#dfe5df]">
            {roleAreas.map((area) => {
              const grant = role.access[area.id] ?? { view: false, extra: false };
              return (
                <li key={area.id} className="grid grid-cols-1 items-start gap-2 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:gap-3">
                  <span className="font-medium text-[#112c23]">{area.label}</span>
                  <Grant on={grant.view} label={area.detailView} />
                  <Grant on={grant.extra} label={area.detailExtra} />
                </li>
              );
            })}
          </ul>
          {role.id === "owner" ? <div className="mt-3"><RoleChip value="Protected role" /></div> : (
            <Link href={`/roles/${role.id}/edit`} className="mt-3 inline-flex h-[38px] items-center gap-2 rounded-[7px] border border-[#dfe5df] px-3 text-sm text-[#112c23]">
              <RoleIcon name="edit" />
              Edit permissions
            </Link>
          )}
        </section>
      </div>
      <Modal sheet open={inviteOpen} title="Invite member" description={`Send an administrator an invitation to ${portal.workspaceName}.`} onClose={() => setInviteOpen(false)}>
        <form onSubmit={(event) => {
          event.preventDefault();
          if (!email.trim() && !employeeId) { setError("Enter a work email to send the invitation."); return; }
          const message = portal.inviteMember({ email, roleId: inviteRoleId, employeeId });
          if (message) { setError(message); return; }
          setInviteOpen(false); setEmail(""); setEmployeeId(""); setError("");
        }}>
          <MemberSearch employees={portal.employees} query={email} selectedId={employeeId} onQuery={(value) => { setEmail(value); setError(""); }} onSelect={(person) => { setEmployeeId(person?.id ?? ""); if (person) setEmail(person.email); }} />
          <div className="mt-4">
            <p className="mb-1.5 text-sm font-medium text-[#112c23]">Role</p>
            <RoleSelect ariaLabel="Role" value={inviteRoleName} options={rolesForInvite.map((item) => item.name)} defaultOpen={roleMenuOpen} onChange={(name) => setInviteRoleId(rolesForInvite.find((item) => item.name === name)?.id ?? inviteRoleId)} />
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
              <RoleSelect ariaLabel="Role" value={manageRoleName} options={rolesForInvite.map((item) => item.name)} defaultOpen={roleMenuOpen} onChange={(name) => setNextRole(rolesForInvite.find((item) => item.name === name)?.id ?? nextRole)} />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" className={quietButton} onClick={() => setRemoveId(member.id)}><TrashIcon />Remove access</button>
              {member.status === "Invited" ? <button type="button" className={quietButton} onClick={() => { portal.resendInvite(member.id); setManageId(null); }}><MailIcon />Resend invite</button> : null}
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
              <button type="button" className={dangerButton} onClick={() => { portal.removeMember(removing.id); setRemoveId(null); setManageId(null); }}>Remove access</button>
            </DialogActions>
          </div>
        ) : null}
      </Modal>
      <Modal sheet open={deleteOpen} title="Delete role" description={`This removes the role from ${portal.workspaceName}.`} onClose={() => setDeleteOpen(false)}>
        <div className="flex h-[52px] items-center gap-3 rounded-lg bg-[#f4f6f3] px-3.5">
          <RoleIcon name="shield-sm" className="size-5" />
          <span className="text-base font-medium text-[#112c23]">{role.name}</span>
        </div>
        {blocked ? <p className="mt-3 text-sm text-[#b42318]">Reassign or remove all members and pending invitations first.</p> : null}
        <DialogActions>
          <button type="button" className={quietButton} onClick={() => setDeleteOpen(false)}>Cancel</button>
          <button type="button" disabled={blocked} className={`${quietButton} disabled:opacity-50`} onClick={() => { const message = portal.deleteRole(role.id); if (message) { setError(message); return; } router.push("/roles"); }}>
            <RoleIcon name="trash" />
            Delete role
          </button>
        </DialogActions>
      </Modal>
    </div>
  );
}

function Grant({ on, label }: { on: boolean; label: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs ${on ? "text-[#216746]" : "text-[#8a9a92]"}`}>
      {on ? <RoleIcon name="check" className="size-3.5" /> : "—"}
      {on ? label : ""}
    </span>
  );
}

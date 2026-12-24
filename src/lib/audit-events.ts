export type AuditEvent = {
  id: string;
  action: string;
  admin: string;
  resource: string;
  at: string;
  recorded: string;
  outcome: string;
  summary: string;
  session?: boolean;
};

export const auditEvents: AuditEvent[] = [
  { id: "sign-in-email", action: "Sign-in email changed", admin: "Shai Hulud", resource: "Administrator account", at: "Today · 10:42 WAT", recorded: "Today · 10:42 WAT", outcome: "Recorded", summary: "Sign-in email updated for the administrator account.", session: true },
  { id: "role-assignment", action: "Role assignment", admin: "Employer admin", resource: "Mariam Bello", at: "6 Nov · 14:03", recorded: "6 Nov · 14:03 WAT", outcome: "Recorded", summary: "Mariam Bello · Payroll manager to Payroll reviewer" },
  { id: "export-snapshot", action: "Export snapshot", admin: "Payroll manager", resource: "ACM-OCT-2026", at: "6 Nov · 11:24", recorded: "6 Nov · 11:24 WAT", outcome: "Recorded", summary: "October payroll snapshot exported." },
  { id: "employment-status", action: "Employment status", admin: "People operations", resource: "Ada Okafor · ACM-0018", at: "6 Nov · 10:12", recorded: "6 Nov · 10:12 WAT", outcome: "Recorded", summary: "Employment status updated for Ada Okafor." },
  { id: "api-key", action: "API key rotated", admin: "Employer admin", resource: "Payroll API", at: "6 Nov · 09:40", recorded: "6 Nov · 09:40 WAT", outcome: "Recorded", summary: "Payroll API key rotated." },
  { id: "webhook", action: "Webhook updated", admin: "Employer admin", resource: "Earnings webhook", at: "6 Nov · 09:18", recorded: "6 Nov · 09:18 WAT", outcome: "Recorded", summary: "Earnings webhook endpoint updated." },
];

export const auditActions = ["All actions", "Role assignment", "Export snapshot", "Employment status", "API key rotated", "Webhook updated", "Sign-in email changed"];
export const auditAdmins = ["All administrators", "Employer admin", "Payroll manager", "People operations", "Shai Hulud"];
export const auditDates = ["All dates", "6 Nov", "This session"];

import type { FundingPhase, Payroll } from "@/lib/types";
import type { DeductionDelivery, PayrollPhase, SalaryPayer, SalarySource } from "@/lib/salary-data";

export type UiReviewPatch = {
  payrollPhase?: PayrollPhase;
  salaryPayer?: SalaryPayer;
  salaryEnabled?: boolean;
  salarySource?: SalarySource;
  salaryFinal?: boolean;
  deductionDelivery?: DeductionDelivery;
  femiMatched?: boolean;
  fundingPhase?: FundingPhase;
  fundingAmount?: number;
  approver?: "Shai Hulud" | "Bola Adebayo";
  payrollFrequency?: Payroll["frequency"];
  integrationApi?: "Connected" | "Not connected";
  integrationSftp?: "Connected" | "Not connected";
  heldReview?: 0 | 1 | 2;
};

export type UiStateItem = {
  id: string;
  label: string;
  href: string;
  patch?: UiReviewPatch;
};

export type UiStateGroup = {
  id: string;
  label: string;
  items: UiStateItem[];
};

export type UiPageStates = {
  id: string;
  label: string;
  groups: UiStateGroup[];
};

export type UiPortalSnapshot = {
  salaryPayer: SalaryPayer;
  salaryEnabled: boolean;
  payrollPhase: PayrollPhase;
  femiMatched: boolean;
  deductionDelivery: DeductionDelivery;
  fundingPhase: FundingPhase;
};

const organisationClose = (phase: PayrollPhase, delivery: DeductionDelivery = "file"): UiReviewPatch => ({
  salaryPayer: "organisation",
  salaryEnabled: false,
  deductionDelivery: delivery,
  femiMatched: true,
  payrollPhase: phase,
});

const wageetClose = (phase: PayrollPhase, source: SalarySource = "api"): UiReviewPatch => ({
  salaryPayer: "wageet",
  salaryEnabled: true,
  salarySource: source,
  femiMatched: phase !== "missing-id",
  payrollPhase: phase,
  approver: phase === "awaiting-approval" ? "Bola Adebayo" : "Shai Hulud",
});

const payrollCloseGroups: UiStateGroup[] = [
  {
    id: "close-file",
    label: "File delivery",
    items: [
      { id: "close-ready", label: "Ready to send", href: "/dashboard/payroll-close?state=ready", patch: organisationClose("ready") },
      { id: "close-pending", label: "Pending transfer", href: "/dashboard/payroll-close?state=pending-transfer", patch: organisationClose("pending-transfer") },
      { id: "close-upload-report", label: "Upload report", href: "/dashboard/payroll-close?state=awaiting-report", patch: organisationClose("awaiting-report") },
      { id: "close-report-check", label: "Report check", href: "/dashboard/payroll-close?state=report-check", patch: organisationClose("report-check") },
      { id: "close-wrong-report", label: "Wrong report", href: "/dashboard/payroll-close?state=wrong-report", patch: organisationClose("wrong-report") },
      { id: "close-empty-report", label: "Empty report", href: "/dashboard/payroll-close?state=empty-report", patch: organisationClose("empty-report") },
      { id: "close-difference", label: "Difference", href: "/dashboard/payroll-close?state=difference", patch: organisationClose("difference") },
      { id: "close-reconciled", label: "Reconciled", href: "/dashboard/payroll-close?state=reconciled", patch: organisationClose("reconciled") },
      { id: "close-october", label: "October empty cycle", href: "/dashboard/payroll-close?cycle=October", patch: organisationClose("ready") },
    ],
  },
  {
    id: "close-api",
    label: "API delivery",
    items: [
      { id: "close-payroll-check", label: "Payroll check", href: "/dashboard/payroll-close?state=payroll-check", patch: organisationClose("payroll-check", "api") },
      { id: "close-delivery-failed", label: "Delivery failed", href: "/dashboard/payroll-close?state=delivery-failed", patch: organisationClose("delivery-failed", "api") },
      { id: "close-response-delayed", label: "Response delayed", href: "/dashboard/payroll-close?state=response-delayed", patch: organisationClose("response-delayed", "api") },
    ],
  },
  {
    id: "close-wageet",
    label: "Wageet payroll close",
    items: [
      { id: "wageet-approval", label: "Ready for approval", href: "/dashboard/payroll-close?state=approval&payer=wageet", patch: wageetClose("approval") },
      { id: "wageet-upload", label: "Upload payroll file", href: "/dashboard/payroll-close?state=upload&payer=wageet&source=file", patch: wageetClose("upload", "file") },
      { id: "wageet-wrong-cycle", label: "Wrong cycle", href: "/dashboard/payroll-close?state=wrong-cycle&payer=wageet&source=file", patch: wageetClose("wrong-cycle", "file") },
      { id: "wageet-record-errors", label: "Record errors", href: "/dashboard/payroll-close?state=record-errors&payer=wageet&source=file", patch: wageetClose("record-errors", "file") },
      { id: "wageet-empty-file", label: "Empty file", href: "/dashboard/payroll-close?state=empty-file&payer=wageet&source=file", patch: wageetClose("empty-file", "file") },
      { id: "wageet-file-check", label: "File check", href: "/dashboard/payroll-close?state=file-check&payer=wageet&source=file", patch: wageetClose("file-check", "file") },
      { id: "wageet-no-employees", label: "No employees", href: "/dashboard/payroll-close?state=no-employees&payer=wageet&source=file", patch: wageetClose("no-employees", "file") },
      { id: "wageet-missing-id", label: "Missing ID", href: "/dashboard/payroll-close?state=missing-id&payer=wageet", patch: wageetClose("missing-id") },
      { id: "wageet-bank-check", label: "Bank check", href: "/dashboard/payroll-close?state=bank-check&payer=wageet", patch: wageetClose("bank-check") },
      { id: "wageet-pending-withdrawal", label: "Pending withdrawal", href: "/dashboard/payroll-close?state=pending-withdrawal&payer=wageet", patch: wageetClose("pending-withdrawal") },
      { id: "wageet-discrepancy", label: "Pay discrepancy", href: "/dashboard/payroll-close?state=discrepancy&payer=wageet", patch: wageetClose("discrepancy") },
      { id: "wageet-funding-gap", label: "Funding gap", href: "/dashboard/payroll-close?state=funding-gap&payer=wageet", patch: wageetClose("funding-gap") },
      { id: "wageet-no-payment", label: "No payment", href: "/dashboard/payroll-close?state=no-payment&payer=wageet", patch: wageetClose("no-payment") },
      { id: "wageet-review-changes", label: "Review changes", href: "/dashboard/payroll-close?state=review-changes&payer=wageet", patch: wageetClose("review-changes") },
      { id: "wageet-awaiting-approval", label: "Awaiting approval", href: "/dashboard/payroll-close?state=awaiting-approval&payer=wageet", patch: wageetClose("awaiting-approval") },
      { id: "wageet-scheduled", label: "Scheduled", href: "/dashboard/payroll-close?state=scheduled&payer=wageet", patch: wageetClose("scheduled") },
    ],
  },
];

const deductionsGroups: UiStateGroup[] = [
  {
    id: "deductions-matching",
    label: "Employee matching",
    items: [
      { id: "deductions-matched", label: "Matched", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "file", femiMatched: true } },
      { id: "deductions-missing", label: "Missing ID", href: "/integrations/payroll-deductions?missing=1", patch: { ...organisationClose("ready"), femiMatched: false } },
      { id: "deductions-empty", label: "No employees", href: "/integrations/payroll-deductions?empty=1", patch: organisationClose("ready") },
    ],
  },
  {
    id: "deductions-delivery",
    label: "Deduction delivery",
    items: [
      { id: "deductions-file", label: "File upload", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "file", femiMatched: true } },
      { id: "deductions-api", label: "API delivery", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "api", femiMatched: true } },
    ],
  },
  {
    id: "deductions-cycle",
    label: "Payroll cycle",
    items: [
      { id: "deductions-locked", label: "Locked", href: "/integrations/payroll-deductions", patch: organisationClose("reconciled") },
    ],
  },
];

const withdrawalGroups: UiStateGroup[] = [
  {
    id: "withdrawals-cycle",
    label: "Pay cycle",
    items: [
      { id: "tx-november", label: "November withdrawals", href: "/transactions" },
      { id: "tx-october", label: "October withdrawals", href: "/transactions?cycle=October" },
      { id: "tx-september", label: "September empty cycle", href: "/transactions?cycle=September" },
      { id: "tx-all", label: "All pay cycles", href: "/transactions?cycle=All" },
    ],
  },
  {
    id: "withdrawals-status",
    label: "Status filter",
    items: [
      { id: "tx-successful", label: "Successful", href: "/transactions?status=Successful" },
      { id: "tx-pending", label: "Pending", href: "/transactions?status=Pending" },
      { id: "tx-failed", label: "Failed payouts", href: "/transactions?status=Failed" },
      { id: "tx-reversed", label: "Reversed", href: "/transactions?status=Reversed" },
      { id: "tx-adjusted", label: "Adjusted", href: "/transactions?status=Adjusted" },
      { id: "tx-unmatched", label: "No matching withdrawals", href: "/transactions?status=Failed&q=none" },
    ],
  },
  {
    id: "withdrawals-ledger",
    label: "Ledger states",
    items: [
      { id: "tx-search", label: "Ada search", href: "/transactions?q=WGT-009142&search=1" },
      { id: "tx-empty", label: "No withdrawals yet", href: "/transactions?empty=1" },
      { id: "tx-export", label: "Export dialog", href: "/transactions?export=1" },
      { id: "tx-funding", label: "Funding history", href: "/transactions?type=Top-up" },
    ],
  },
];

function withdrawalDetailGroups(): UiStateGroup[] {
  return [
    {
      id: "withdrawal-detail",
      label: "Transaction details",
      items: [
        { id: "tx-detail-successful", label: "Successful withdrawal", href: "/transactions/wgt-009142" },
        { id: "tx-detail-pending", label: "Pending withdrawal", href: "/transactions/wgt-009117" },
        { id: "tx-detail-failed", label: "Failed withdrawal", href: "/transactions/wgt-009128" },
        { id: "tx-detail-reversed", label: "Reversed withdrawal", href: "/transactions/wgt-009104" },
        { id: "tx-detail-adjusted", label: "Adjusted withdrawal", href: "/transactions/wgt-009086" },
        { id: "tx-detail-funding", label: "Funding received", href: "/transactions/wgt-fd-061" },
        { id: "tx-detail-review", label: "Request payout review", href: "/transactions/wgt-009128?review=1" },
        { id: "tx-detail-debit", label: "Debit reason", href: "/transactions/wgt-009128?review=1&reason=Employee%20reports%20a%20debit" },
        { id: "tx-detail-deduction", label: "Deduction reason", href: "/transactions/wgt-009128?review=1&reason=Check%20payroll%20deduction" },
        { id: "tx-detail-complete", label: "Review complete", href: "/transactions/wgt-acm-0508" },
      ],
    },
  ];
}

const salaryGroups: UiStateGroup[] = [
  {
    id: "salaries-current",
    label: "November payments",
    items: [
      { id: "salaries-empty", label: "No payments yet", href: "/transactions/salaries", patch: wageetClose("approval") },
      { id: "salaries-scheduled", label: "Scheduled", href: "/transactions/salaries?state=scheduled", patch: wageetClose("scheduled") },
      { id: "salaries-processing", label: "Processing", href: "/transactions/salaries?state=processing", patch: wageetClose("processing") },
      { id: "salaries-partial", label: "Partially paid", href: "/transactions/salaries?state=partial", patch: wageetClose("partial") },
      { id: "salaries-failed", label: "Failed", href: "/transactions/salaries?state=failed", patch: wageetClose("failed") },
      { id: "salaries-retry", label: "Retry pending", href: "/transactions/salaries?state=retry-pending", patch: wageetClose("retry-pending") },
      { id: "salaries-paid", label: "Paid tracking", href: "/transactions/salaries?state=paid&view=tracking", patch: wageetClose("paid") },
      { id: "salaries-receipt", label: "Payment receipt", href: "/transactions/salaries?state=paid&view=tracking&receipt=1", patch: wageetClose("paid") },
      { id: "salaries-export", label: "Export report", href: "/transactions/salaries?state=paid&view=tracking&export=1", patch: wageetClose("paid") },
      { id: "salaries-retry-modal", label: "Retry payment", href: "/transactions/salaries?state=failed&retry=1", patch: wageetClose("failed") },
    ],
  },
  {
    id: "salaries-history",
    label: "Payment history",
    items: [
      { id: "salaries-november", label: "November history", href: "/transactions/salaries?state=paid", patch: wageetClose("paid") },
      { id: "salaries-october", label: "October history", href: "/transactions/salaries?cycle=October", patch: wageetClose("paid") },
      { id: "salaries-september", label: "September history", href: "/transactions/salaries?cycle=September", patch: wageetClose("paid") },
      { id: "salaries-all", label: "All payments", href: "/transactions/salaries?cycle=All&state=paid", patch: wageetClose("paid") },
    ],
  },
];

const payrollRunGroups: UiStateGroup[] = [
  {
    id: "runs-organisation",
    label: "Organisation payroll",
    items: [
      { id: "runs-ready", label: "Ready to close", href: "/payroll", patch: organisationClose("ready") },
      { id: "runs-pending", label: "Pending transfer", href: "/payroll?state=pending-transfer", patch: organisationClose("pending-transfer") },
      { id: "runs-awaiting-report", label: "Awaiting report", href: "/payroll?state=awaiting-report", patch: organisationClose("awaiting-report") },
      { id: "runs-reconciled", label: "Reconciled", href: "/payroll?state=reconciled", patch: organisationClose("reconciled") },
    ],
  },
  {
    id: "runs-wageet",
    label: "Wageet payroll",
    items: [
      { id: "runs-wageet-ready", label: "Ready for approval", href: "/payroll?payer=wageet&state=approval", patch: wageetClose("approval") },
      { id: "runs-wageet-upload", label: "Awaiting file", href: "/payroll?payer=wageet&state=upload", patch: wageetClose("upload", "file") },
      { id: "runs-wageet-awaiting", label: "Awaiting approval", href: "/payroll?payer=wageet&state=awaiting-approval", patch: wageetClose("awaiting-approval") },
      { id: "runs-wageet-funding", label: "Funding gap", href: "/payroll?payer=wageet&state=funding-gap", patch: wageetClose("funding-gap") },
      { id: "runs-wageet-scheduled", label: "Scheduled", href: "/payroll?payer=wageet&state=scheduled", patch: wageetClose("scheduled") },
      { id: "runs-wageet-processing", label: "Processing", href: "/payroll?payer=wageet&state=processing", patch: wageetClose("processing") },
      { id: "runs-wageet-partial", label: "Partially paid", href: "/payroll?payer=wageet&state=partial", patch: wageetClose("partial") },
      { id: "runs-wageet-failed", label: "Failed", href: "/payroll?payer=wageet&state=failed", patch: wageetClose("failed") },
      { id: "runs-wageet-retry", label: "Retry pending", href: "/payroll?payer=wageet&state=retry-pending", patch: wageetClose("retry-pending") },
      { id: "runs-wageet-paid", label: "Paid", href: "/payroll?payer=wageet&state=paid", patch: wageetClose("paid") },
    ],
  },
  {
    id: "runs-history",
    label: "Payroll history",
    items: [
      { id: "runs-october", label: "October history", href: "/payroll?cycle=October", patch: organisationClose("ready") },
      { id: "runs-september", label: "September history", href: "/payroll?cycle=September", patch: organisationClose("ready") },
    ],
  },
];

const fundingGroups: UiStateGroup[] = [
  {
    id: "funding-flow",
    label: "Prepare funding",
    items: [
      { id: "funding-idle", label: "Prepare funding", href: "/get-started/funding", patch: { fundingPhase: "idle", fundingAmount: 0 } },
      { id: "funding-transfer", label: "Transfer account", href: "/get-started/funding", patch: { fundingPhase: "transfer", fundingAmount: 50000 } },
      { id: "funding-expired", label: "Account expired", href: "/get-started/funding", patch: { fundingPhase: "expired", fundingAmount: 50000 } },
      { id: "funding-confirming", label: "Confirming transfer", href: "/get-started/funding", patch: { fundingPhase: "confirming", fundingAmount: 50000 } },
    ],
  },
];

const employeeGroups: UiStateGroup[] = [
  {
    id: "employees-directory",
    label: "Employee directory",
    items: [
      { id: "employees-all", label: "All employees", href: "/employees" },
      { id: "employees-invited", label: "Invited", href: "/employees?view=invited" },
      { id: "employees-active", label: "Active employees", href: "/employees?status=Active" },
      { id: "employees-inactive", label: "Inactive employees", href: "/employees?status=Inactive" },
      { id: "employees-sort-az", label: "Name A–Z", href: "/employees?sort=az" },
      { id: "employees-sort-za", label: "Name Z–A", href: "/employees?sort=za" },
      { id: "employees-pending", label: "Pending invites", href: "/employees?view=invited&status=Pending" },
      { id: "employees-failed", label: "Failed invitations", href: "/employees?view=invited&status=Delivery%20failed" },
      { id: "employees-empty", label: "No matches", href: "/employees?q=zzzz" },
    ],
  },
  {
    id: "employees-invite",
    label: "Invite employee",
    items: [
      { id: "employees-invite", label: "Add employee", href: "/employees?invite=1" },
      { id: "employees-invite-required", label: "Required details", href: "/employees?invite=1&error=required" },
      { id: "employees-invite-account", label: "Account not verified", href: "/employees?invite=1&error=account" },
      { id: "employees-invite-two", label: "Two employees", href: "/employees?invite=1&rows=2" },
      { id: "employees-invite-sent", label: "Invitation sent", href: "/employees?view=invited&sent=1" },
    ],
  },
  {
    id: "employees-export",
    label: "Export",
    items: [
      { id: "employees-export", label: "Export employees", href: "/employees?export=1" },
      { id: "employees-export-invites", label: "Export invitations", href: "/employees?view=invited&export=1" },
      { id: "employees-exported-csv", label: "Employee CSV ready", href: "/employees?exported=csv" },
      { id: "employees-exported-pdf", label: "Employee PDF ready", href: "/employees?exported=pdf" },
      { id: "employees-exported-invite-csv", label: "Invitation CSV ready", href: "/employees?view=invited&exported=csv" },
      { id: "employees-exported-invite-pdf", label: "Invitation PDF ready", href: "/employees?view=invited&exported=pdf" },
    ],
  },
];

const recordOverviewGroups: UiStateGroup[] = [
  {
    id: "records-overview",
    label: "Earnings overview",
    items: [
      { id: "records-overview", label: "All work records", href: "/work-records" },
      { id: "records-caught-up", label: "Needs attention cleared", href: "/work-records?attention=0" },
      { id: "records-manual-empty", label: "Waiting for first upload", href: "/work-records?manual=none" },
      { id: "records-sources-empty", label: "No earnings sources", href: "/work-records?sources=none" },
      { id: "records-saved", label: "Correction saved", href: "/work-records?saved=1" },
      { id: "records-posted-amount", label: "Earnings posted", href: "/work-records?posted=amount" },
    ],
  },
];

const recordGroups: UiStateGroup[] = [
  {
    id: "records-directory",
    label: "Record directory",
    items: [
      { id: "records-all", label: "All records", href: "/work-records/all" },
      { id: "records-submissions", label: "Submissions", href: "/work-records/all?view=submissions" },
      { id: "records-oldest", label: "Oldest first", href: "/work-records/all?sort=oldest" },
      { id: "records-confirmed", label: "Confirmed filter", href: "/work-records/all?status=Confirmed" },
      { id: "records-corrected", label: "Corrected filter", href: "/work-records/all?status=Corrected" },
      { id: "records-search", label: "Search results", href: "/work-records/all?q=EMP002" },
      { id: "records-empty", label: "No records", href: "/work-records/all?empty=1" },
      { id: "records-add", label: "Add record", href: "/work-records/all?add=1" },
      { id: "records-past-add", label: "Past-period record", href: "/work-records/all?add=1&past=1" },
      { id: "records-export", label: "Export records", href: "/work-records/all?export=1" },
      { id: "records-detail", label: "Work record", href: "/work-records/all?record=r3" },
      { id: "records-correct", label: "Correct record", href: "/work-records/all?record=r3&correct=1" },
      { id: "records-added", label: "Record added", href: "/work-records/all?added=1" },
      { id: "records-posted", label: "Imported records", href: "/work-records/all?posted=contract" },
      { id: "records-past-posted", label: "Past record posted", href: "/work-records/all?posted=past" },
    ],
  },
];

const reviewGroups: UiStateGroup[] = [
  {
    id: "upload-review",
    label: "Spreadsheet review",
    items: [
      { id: "review-amount", label: "Amount errors", href: "/work-records/upload/review" },
      { id: "review-fixed", label: "Amount corrected", href: "/work-records/upload/review?fixed=amount" },
      { id: "review-november", label: "November file", href: "/work-records/upload/review?file=november" },
      { id: "review-fix", label: "Fix unmatched row", href: "/work-records/upload/review?file=november&fix=1" },
      { id: "review-validated", label: "Validated rows", href: "/work-records/upload/review?file=november&fixed=1" },
      { id: "review-past", label: "Past period", href: "/work-records/upload/review?period=past" },
    ],
  },
];

const uploadGroups: UiStateGroup[] = [
  {
    id: "upload-file",
    label: "Spreadsheet upload",
    items: [
      { id: "upload-default", label: "Upload work records", href: "/work-records/upload" },
      { id: "upload-invalid", label: "Invalid file", href: "/work-records/upload?invalid=1" },
      { id: "upload-template", label: "Record template", href: "/work-records/upload?template=1" },
    ],
  },
];

const salaryGroupsRecords: UiStateGroup[] = [
  {
    id: "salary-accrual",
    label: "Salary accrual",
    items: [
      { id: "salary-calendar", label: "Calendar days", href: "/work-records/salary" },
      { id: "salary-weekdays", label: "Scheduled weekdays", href: "/work-records/salary?basis=weekdays" },
    ],
  },
];

const syncGroups: UiStateGroup[] = [
  {
    id: "payroll-sync",
    label: "Payroll sync",
    items: [
      { id: "sync-held", label: "Held rows", href: "/work-records/sync" },
      { id: "sync-healthy", label: "Healthy sync", href: "/work-records/sync?held=0" },
    ],
  },
];

const manualGroups: UiStateGroup[] = [
  {
    id: "manual-uploads",
    label: "Manual uploads",
    items: [
      { id: "manual-ready", label: "Upload schedule", href: "/work-records/manual" },
      { id: "manual-awaiting", label: "Awaiting upload", href: "/work-records/manual?upload=none" },
    ],
  },
];

const confirmedGroups: UiStateGroup[] = [
  {
    id: "confirmed-earnings",
    label: "Confirmed earnings",
    items: [
      { id: "confirmed-calendar", label: "Confirmed earnings", href: "/work-records/confirmed" },
      { id: "confirmed-weekdays", label: "Weekday accrual", href: "/work-records/confirmed?basis=weekdays" },
      { id: "confirmed-salary", label: "Salary earnings", href: "/work-records/confirmed?view=salary" },
      { id: "confirmed-matched", label: "Matched earnings", href: "/work-records/confirmed?view=matched" },
      { id: "confirmed-uploaded", label: "Uploaded earnings", href: "/work-records/confirmed?view=uploaded" },
    ],
  },
];

const policyGroups: UiStateGroup[] = [
  {
    id: "policy-views",
    label: "Access policy",
    items: [
      { id: "policy-current", label: "Current policy", href: "/access-policy" },
      { id: "policy-scheduled", label: "Scheduled policy", href: "/access-policy?view=scheduled" },
    ],
  },
];

function employeeDetailGroups(pathname: string): UiStateGroup[] {
  return [
    {
      id: "employee-detail",
      label: "Employee details",
      items: [
        { id: "employee-overview", label: "Overview", href: pathname },
        { id: "employee-transactions", label: "Transactions", href: `${pathname}?view=transactions` },
        { id: "employee-october", label: "October overview", href: `${pathname}?cycle=october` },
        { id: "employee-september", label: "September overview", href: `${pathname}?cycle=september` },
        { id: "employee-october-tx", label: "October withdrawals", href: `${pathname}?view=transactions&cycle=october` },
        { id: "employee-september-tx", label: "September withdrawals", href: `${pathname}?view=transactions&cycle=september` },
        { id: "employee-invitation", label: "Invitation details", href: `${pathname}?view=invitation` },
      ],
    },
    {
      id: "employee-dialogs",
      label: "Employee dialogs",
      items: [
        { id: "employee-edit", label: "Edit employment", href: `${pathname}?edit=1` },
        { id: "employee-linked", label: "Linked workplace", href: `${pathname}?dialog=linked` },
        { id: "employee-end", label: "End access", href: `${pathname}?dialog=end` },
        { id: "employee-restore", label: "Restore access", href: `${pathname}?dialog=restore` },
        { id: "employee-bank", label: "Bank details", href: `${pathname}?dialog=bank` },
        { id: "employee-verify", label: "Verify recipient", href: `${pathname}?dialog=verify` },
        { id: "employee-unverified", label: "Unverified account", href: `${pathname}?dialog=unverified` },
        { id: "employee-email", label: "Correct email", href: `${pathname}?view=invitation&dialog=email` },
        { id: "employee-receipt", label: "Withdrawal receipt", href: `${pathname}?view=transactions&receipt=success` },
        { id: "employee-failed-receipt", label: "Failed receipt", href: `${pathname}?view=transactions&cycle=october&receipt=failed` },
      ],
    },
  ];
}

const settingsProfileGroups: UiStateGroup[] = [
  {
    id: "profile-views",
    label: "Profile & security",
    items: [
      { id: "profile-default", label: "Profile & security", href: "/settings" },
      { id: "profile-pending", label: "Awaiting verification", href: "/settings?notice=pending" },
      { id: "profile-updated", label: "Sign-in email updated", href: "/settings?notice=updated" },
    ],
  },
  {
    id: "profile-modals",
    label: "Account dialogs",
    items: [
      { id: "profile-edit", label: "Edit profile", href: "/settings?modal=edit" },
      { id: "profile-email", label: "Change sign-in email", href: "/settings?modal=email" },
      { id: "profile-password", label: "Confirm password", href: "/settings?modal=password" },
      { id: "profile-code", label: "Verify identity", href: "/settings?modal=code" },
      { id: "profile-current", label: "Current inbox", href: "/settings?modal=current" },
      { id: "profile-next", label: "New inbox", href: "/settings?modal=next" },
      { id: "profile-done", label: "Email changed", href: "/settings?modal=done" },
      { id: "profile-reset", label: "Reset password", href: "/settings?modal=reset" },
      { id: "profile-reset-sent", label: "Reset link requested", href: "/settings?modal=reset-sent" },
      { id: "profile-recovery", label: "Recover account access", href: "/settings?modal=recovery" },
    ],
  },
];

const settingsOrganisationGroups: UiStateGroup[] = [
  {
    id: "organisation-views",
    label: "Organisation",
    items: [
      { id: "organisation-default", label: "Organisation details", href: "/settings/organisation" },
      { id: "organisation-edit", label: "Edit organisation", href: "/settings/organisation/edit" },
    ],
  },
];

const settingsNotificationGroups: UiStateGroup[] = [
  {
    id: "notification-combos",
    label: "Email alerts",
    items: [
      { id: "notifications-all", label: "All optional alerts on", href: "/settings/notifications" },
      { id: "notifications-off", label: "Optional off", href: "/settings/notifications?combo=off" },
      { id: "notifications-payroll", label: "Payroll only", href: "/settings/notifications?combo=payroll" },
      { id: "notifications-employee-off", label: "Employee off", href: "/settings/notifications?combo=employee-off" },
    ],
  },
];

const settingsAuditGroups: UiStateGroup[] = [
  {
    id: "audit-views",
    label: "Audit log",
    items: [
      { id: "audit-default", label: "All recorded events", href: "/settings/audit" },
      { id: "audit-action", label: "Role assignment filter", href: "/settings/audit?action=Role%20assignment" },
      { id: "audit-admin", label: "Payroll manager filter", href: "/settings/audit?admin=Payroll%20manager" },
      { id: "audit-date", label: "This session", href: "/settings/audit?date=This%20session" },
      { id: "audit-email", label: "Sign-in email changed", href: "/settings/audit?email=1" },
      { id: "audit-event", label: "Audit event", href: "/settings/audit/role-assignment" },
    ],
  },
];

const settingsPayrollGroups: UiStateGroup[] = [
  {
    id: "payroll-schedule",
    label: "Payroll schedule",
    items: [
      { id: "payroll-monthly", label: "Monthly schedule", href: "/settings/payroll?frequency=Monthly", patch: { payrollFrequency: "Monthly" } },
      { id: "payroll-weekly", label: "Weekly schedule", href: "/settings/payroll?frequency=Weekly", patch: { payrollFrequency: "Weekly" } },
      { id: "payroll-daily", label: "Daily schedule", href: "/settings/payroll?frequency=Daily", patch: { payrollFrequency: "Daily" } },
      { id: "payroll-exception", label: "Add monthly exception", href: "/settings/payroll?add=1", patch: { payrollFrequency: "Monthly" } },
    ],
  },
];

const settingsPayrollEditGroups: UiStateGroup[] = [
  {
    id: "payroll-edit",
    label: "Edit schedule",
    items: [
      { id: "payroll-edit-monthly", label: "Monthly frequency", href: "/settings/payroll/edit?frequency=Monthly", patch: { payrollFrequency: "Monthly" } },
      { id: "payroll-edit-weekly", label: "Weekly frequency", href: "/settings/payroll/edit?frequency=Weekly", patch: { payrollFrequency: "Weekly" } },
      { id: "payroll-edit-daily", label: "Daily frequency", href: "/settings/payroll/edit?frequency=Daily", patch: { payrollFrequency: "Daily" } },
    ],
  },
];

const integrationGroups: UiStateGroup[] = [
  {
    id: "integration-catalogue",
    label: "Source catalogue",
    items: [
      { id: "int-all", label: "All sources", href: "/integrations", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
      { id: "int-connected", label: "Connected", href: "/integrations?filter=connected", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
      { id: "int-offline", label: "Not connected", href: "/integrations?filter=offline", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
      { id: "int-search", label: "Find a source", href: "/integrations?search=1", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
      { id: "int-none", label: "None connected", href: "/integrations?filter=connected&sources=none", patch: { integrationApi: "Not connected", integrationSftp: "Not connected" } },
      { id: "int-sftp-only", label: "Transfer only", href: "/integrations?sources=sftp", patch: { integrationApi: "Not connected", integrationSftp: "Connected" } },
      { id: "int-both-connected", label: "Both sources", href: "/integrations?filter=connected&sources=all", patch: { integrationApi: "Connected", integrationSftp: "Connected" } },
      { id: "int-both", label: "All connected", href: "/integrations?filter=offline&sources=all", patch: { integrationApi: "Connected", integrationSftp: "Connected" } },
    ],
  },
];

const integrationAddGroups: UiStateGroup[] = [
  {
    id: "integration-add",
    label: "Add integration",
    items: [{ id: "int-add", label: "Add integration", href: "/integrations/add" }],
  },
];

const integrationApiGroups: UiStateGroup[] = [
  {
    id: "integration-api",
    label: "Payroll API",
    items: [
      { id: "int-api", label: "Connected", href: "/integrations/api", patch: { integrationApi: "Connected" } },
      { id: "int-api-configure", label: "Configure API", href: "/integrations/api/configure" },
      { id: "int-api-schedule", label: "Delivery schedule", href: "/integrations/api/configure?schedule=1" },
      { id: "int-api-token", label: "Update access token", href: "/integrations/api/configure?token=1" },
      { id: "int-api-expired", label: "Expired token", href: "/integrations/api/configure?expired=1" },
      { id: "int-api-replace", label: "Replacement token", href: "/integrations/api/configure?expired=1&token=1" },
      { id: "int-api-error", label: "Connection test failed", href: "/integrations/api/configure?error=1" },
      { id: "int-api-disconnect", label: "Disconnect payroll API", href: "/integrations/api/disconnect", patch: { integrationApi: "Connected" } },
    ],
  },
];

const integrationSftpGroups: UiStateGroup[] = [
  {
    id: "integration-sftp",
    label: "Secure file transfer",
    items: [
      { id: "int-sftp-configure", label: "Configure SFTP", href: "/integrations/sftp/configure" },
      { id: "int-sftp-schedule", label: "Delivery schedule", href: "/integrations/sftp/configure?schedule=1" },
      { id: "int-sftp-token", label: "Update SSH credential", href: "/integrations/sftp/configure?token=1" },
      { id: "int-sftp-rejected", label: "Rejected key", href: "/integrations/sftp/configure?rejected=1" },
      { id: "int-sftp-replace", label: "Replacement key", href: "/integrations/sftp/configure?rejected=1&token=1" },
      { id: "int-sftp-error", label: "Connection test failed", href: "/integrations/sftp/configure?error=1" },
      { id: "int-sftp", label: "Connected", href: "/integrations/sftp", patch: { integrationSftp: "Connected" } },
      { id: "int-sftp-disconnect", label: "Disconnect secure file transfer", href: "/integrations/sftp/disconnect", patch: { integrationSftp: "Connected" } },
    ],
  },
];

const integrationKeyGroups: UiStateGroup[] = [
  {
    id: "integration-keys",
    label: "API credentials",
    items: [
      { id: "int-keys", label: "API keys & webhooks", href: "/integrations/api/keys" },
      { id: "int-rotate", label: "Rotate key", href: "/integrations/api/keys?rotate=1" },
      { id: "int-webhook", label: "Configure webhook", href: "/integrations/api/webhook" },
    ],
  },
];

const integrationDeliveryGroups: UiStateGroup[] = [
  {
    id: "integration-deliveries",
    label: "Delivery history",
    items: [
      { id: "int-history", label: "Delivery history", href: "/integrations/deliveries?review=open", patch: { heldReview: 2 } },
      { id: "int-history-partial", label: "Partial history", href: "/integrations/deliveries?review=partial", patch: { heldReview: 1 } },
      { id: "int-history-reviewed", label: "Reviewed history", href: "/integrations/deliveries?review=reviewed", patch: { heldReview: 0 } },
      { id: "int-history-recovered", label: "Recovered history", href: "/integrations/deliveries?recovered=1", patch: { heldReview: 2 } },
      { id: "int-history-completed", label: "Completed history", href: "/integrations/deliveries?review=completed&recovered=1", patch: { heldReview: 0 } },
      { id: "int-delivery-review", label: "Payroll API delivery", href: "/integrations/deliveries/d1?held=2", patch: { heldReview: 2 } },
      { id: "int-delivery-held", label: "Held record", href: "/integrations/deliveries/d1?held=1", patch: { heldReview: 1 } },
      { id: "int-delivery-reviewed", label: "Reviewed delivery", href: "/integrations/deliveries/d1?reviewed=1", patch: { heldReview: 0 } },
      { id: "int-delivery-file", label: "Spreadsheet delivery", href: "/integrations/deliveries/d2" },
      { id: "int-delivery-failed", label: "Failed delivery", href: "/integrations/deliveries/d3" },
      { id: "int-delivery-retry", label: "Retry delivery", href: "/integrations/deliveries/d3/retry" },
      { id: "int-delivery-retry-token", label: "Retry token", href: "/integrations/deliveries/d3/retry?token=1" },
      { id: "int-delivery-retry-error", label: "Rejected token", href: "/integrations/deliveries/d3/retry?error=1" },
      { id: "int-delivery-recovered", label: "Delivery recovered", href: "/integrations/deliveries/d4" },
    ],
  },
];

const salarySetupGroups: UiStateGroup[] = [
  {
    id: "salary-setup",
    label: "Salary source",
    items: [{ id: "salary-source", label: "Salary source", href: "/integrations/salary-payments" }],
  },
];

const settingsPaymentGroups: UiStateGroup[] = [
  {
    id: "payment-settings",
    label: "Payment settings",
    items: [
      { id: "payments-organisation", label: "Organisation pays", href: "/settings/payroll/payments?payer=organisation", patch: { salaryPayer: "organisation", salaryEnabled: false } },
      { id: "payments-setup", label: "Salary setup", href: "/settings/payroll/payments?setup=1", patch: { salaryPayer: "wageet", salaryEnabled: false, salarySource: "api" } },
      { id: "payments-conflict", label: "Salary payments still on", href: "/settings/payroll/payments?conflict=1", patch: { salaryPayer: "wageet", salaryEnabled: false, salarySource: "api" } },
      { id: "payments-enabled", label: "Wageet enabled", href: "/settings/payroll/payments?enabled=1", patch: { salaryPayer: "wageet", salaryEnabled: true, salarySource: "api", salaryFinal: false } },
    ],
  },
];

export function pageStatesFor(pathname: string): UiPageStates | null {
  if (pathname.startsWith("/dashboard/payroll-close")) return { id: "payroll-close", label: "Payroll close", groups: payrollCloseGroups };
  if (pathname.startsWith("/integrations/payroll-deductions")) return { id: "deductions", label: "Payroll deductions", groups: deductionsGroups };
  if (pathname.startsWith("/integrations/salary-payments")) return { id: "salary-setup", label: "Salary payments", groups: salarySetupGroups };
  if (pathname.startsWith("/integrations/api/keys") || pathname.startsWith("/integrations/api/webhook")) return { id: "integration-keys", label: "API keys & webhooks", groups: integrationKeyGroups };
  if (pathname.startsWith("/integrations/api")) return { id: "integration-api", label: "Payroll API", groups: integrationApiGroups };
  if (pathname.startsWith("/integrations/sftp")) return { id: "integration-sftp", label: "Secure file transfer", groups: integrationSftpGroups };
  if (pathname.startsWith("/integrations/deliveries")) return { id: "integration-deliveries", label: "Delivery history", groups: integrationDeliveryGroups };
  if (pathname.startsWith("/integrations/add")) return { id: "integration-add", label: "Add integration", groups: integrationAddGroups };
  if (pathname.startsWith("/integrations")) return { id: "integrations", label: "Integrations", groups: integrationGroups };
  if (pathname.startsWith("/transactions/salaries")) return { id: "salary-payments", label: "Salary payments", groups: salaryGroups };
  if (pathname === "/transactions") return { id: "withdrawals", label: "Employee withdrawals", groups: withdrawalGroups };
  if (pathname.startsWith("/transactions/")) return { id: "withdrawal-detail", label: "Transaction details", groups: withdrawalDetailGroups() };
  if (pathname === "/payroll" || pathname.startsWith("/payroll/")) return { id: "payroll-runs", label: "Payroll runs", groups: payrollRunGroups };
  if (pathname.startsWith("/get-started/funding")) return { id: "funding", label: "Funding", groups: fundingGroups };
  if (pathname === "/employees") return { id: "employees", label: "Employees", groups: employeeGroups };
  if (pathname.startsWith("/employees/")) return { id: "employee-detail", label: "Employee details", groups: employeeDetailGroups(pathname) };
  if (pathname === "/work-records") return { id: "records-overview", label: "Work records", groups: recordOverviewGroups };
  if (pathname.startsWith("/work-records/all") || pathname.startsWith("/work-records/r")) return { id: "records", label: "Work records", groups: recordGroups };
  if (pathname.startsWith("/work-records/upload/review/correct")) return { id: "records-correct-row", label: "Correct row 3", groups: [{ id: "correct-row", label: "Correct amount", items: [{ id: "correct-row", label: "Correct row 3", href: "/work-records/upload/review/correct" }] }] };
  if (pathname.startsWith("/work-records/upload/review")) return { id: "upload-review", label: "Spreadsheet review", groups: reviewGroups };
  if (pathname.startsWith("/work-records/upload") && !pathname.startsWith("/work-records/upload/")) return { id: "upload", label: "Upload work records", groups: uploadGroups };
  if (pathname.startsWith("/work-records/salary/assigned")) return { id: "records-assigned", label: "Employee already assigned", groups: [{ id: "assigned", label: "Source overlap", items: [{ id: "assigned", label: "Employee already assigned", href: "/work-records/salary/assigned" }] }] };
  if (pathname.startsWith("/work-records/salary") && !pathname.startsWith("/work-records/salary/setup")) return { id: "salary-accrual", label: "Salary accrual", groups: salaryGroupsRecords };
  if (pathname === "/work-records/sync") return { id: "payroll-sync", label: "Payroll sync", groups: syncGroups };
  if (pathname.startsWith("/work-records/manual") && !pathname.startsWith("/work-records/manual/setup")) return { id: "manual-uploads", label: "Manual uploads", groups: manualGroups };
  if (pathname.startsWith("/work-records/confirmed")) return { id: "confirmed-earnings", label: "Confirmed work records", groups: confirmedGroups };
  if (pathname.startsWith("/work-records/sources")) return { id: "records-sources", label: "Earnings sources", groups: [{ id: "sources", label: "Earnings sources", items: [{ id: "sources", label: "Earnings sources", href: "/work-records/sources" }] }] };
  if (pathname.startsWith("/work-records/held")) return { id: "records-held", label: "Records needing attention", groups: [{ id: "held", label: "Held records", items: [{ id: "held", label: "Held records", href: "/work-records/held" }, { id: "held-cleared", label: "Queue cleared", href: "/work-records/held?cleared=1" }] }] };
  if (pathname.startsWith("/work-records/attention/leave")) return { id: "records-leave", label: "Review unpaid leave", groups: [{ id: "leave", label: "Unpaid leave", items: [{ id: "leave", label: "Review unpaid leave", href: "/work-records/attention/leave" }] }] };
  if (pathname.startsWith("/work-records/attention/match")) return { id: "records-match", label: "Match employee ID", groups: [{ id: "match", label: "Match employee", items: [{ id: "match", label: "Match employee ID", href: "/work-records/attention/match" }] }] };
  if (pathname.startsWith("/work-records/attention/conflict")) return { id: "records-conflict", label: "Compare work records", groups: [{ id: "conflict", label: "Changed earnings", items: [{ id: "conflict", label: "Compare work records", href: "/work-records/attention/conflict" }] }] };
  if (pathname.startsWith("/work-records/sync/history")) return { id: "records-history", label: "Delivery history", groups: [{ id: "history", label: "Delivery history", items: [{ id: "history", label: "Delivery history", href: "/work-records/sync/history" }] }] };
  if (pathname.startsWith("/work-records/sync/overdue")) return { id: "records-overdue", label: "Payroll delivery overdue", groups: [{ id: "overdue", label: "Overdue delivery", items: [{ id: "overdue", label: "Payroll delivery overdue", href: "/work-records/sync/overdue" }] }] };
  if (pathname.startsWith("/work-records/sync/reconnect")) return { id: "records-reconnect", label: "Reconnect payroll", groups: [{ id: "reconnect", label: "Reconnect payroll", items: [{ id: "reconnect", label: "Reconnect payroll", href: "/work-records/sync/reconnect" }] }] };
  if (pathname.startsWith("/work-records/sync/connect")) return { id: "records-connect", label: "Connect payroll", groups: [{ id: "connect", label: "Connect payroll", items: [{ id: "connect", label: "Connect payroll", href: "/work-records/sync/connect" }] }] };
  if (pathname.startsWith("/work-records/salary/setup")) return { id: "records-salary-setup", label: "Set up salary accrual", groups: [{ id: "salary-setup", label: "Salary setup", items: [{ id: "salary-setup", label: "Calendar days", href: "/work-records/salary/setup" }, { id: "salary-setup-weekdays", label: "Scheduled weekdays", href: "/work-records/salary/setup?basis=weekdays" }] }] };
  if (pathname.startsWith("/work-records/manual/setup")) return { id: "records-manual-setup", label: "Set up manual uploads", groups: [{ id: "manual-setup", label: "Upload schedule", items: [{ id: "manual-setup", label: "Weekly schedule", href: "/work-records/manual/setup" }, { id: "manual-setup-adhoc", label: "As needed", href: "/work-records/manual/setup?frequency=adhoc" }] }] };
  if (pathname.startsWith("/work-records/upload/past")) return { id: "records-past-upload", label: "Upload past-period records", groups: [{ id: "past-upload", label: "Past-period upload", items: [{ id: "past-upload", label: "Upload past-period records", href: "/work-records/upload/past" }] }] };
  if (pathname.startsWith("/work-records/upload/submission")) return { id: "records-submission", label: "Submission details", groups: [{ id: "submission", label: "Submission details", items: [{ id: "submission-posted", label: "Posted submission", href: "/work-records/upload/submission" }, { id: "submission-operations", label: "Operations payroll", href: "/work-records/upload/submission?file=operations" }] }] };
  if (pathname === "/access-policy") return { id: "policy", label: "Access policy", groups: policyGroups };
  if (pathname.startsWith("/settings/audit/")) return { id: "settings-audit-event", label: "Audit event", groups: [{ id: "audit-event", label: "Audit event", items: [{ id: "audit-event", label: "Audit event", href: pathname }, { id: "audit-default", label: "Audit log", href: "/settings/audit" }] }] };
  if (pathname.startsWith("/settings/audit")) return { id: "settings-audit", label: "Audit log", groups: settingsAuditGroups };
  if (pathname.startsWith("/settings/organisation")) return { id: "settings-organisation", label: "Organisation", groups: settingsOrganisationGroups };
  if (pathname.startsWith("/settings/notifications")) return { id: "settings-notifications", label: "Notifications", groups: settingsNotificationGroups };
  if (pathname.startsWith("/settings/payroll/payments")) return { id: "settings-payments", label: "Payment settings", groups: settingsPaymentGroups };
  if (pathname.startsWith("/settings/payroll/edit")) return { id: "settings-payroll-edit", label: "Edit schedule", groups: settingsPayrollEditGroups };
  if (pathname.startsWith("/settings/payroll")) return { id: "settings-payroll", label: "Payroll schedule", groups: settingsPayrollGroups };
  if (pathname.startsWith("/settings")) return { id: "settings-profile", label: "Profile & security", groups: settingsProfileGroups };
  return null;
}

export function pageStateItems(page: UiPageStates | null) {
  return page?.groups.flatMap((group) => group.items) ?? [];
}

export function pageStateCount(page: UiPageStates | null) {
  return pageStateItems(page).length;
}

export function activeStateId(pathname: string, search: string, portal: UiPortalSnapshot) {
  const page = pageStatesFor(pathname);
  const items = pageStateItems(page);
  if (!page || items.length === 0) return null;

  const params = new URLSearchParams(search);
  const href = search ? `${pathname}?${search}` : pathname;
  const exact = items.find((item) => item.href === href);
  if (exact && items.filter((item) => item.href === href).length === 1) return exact.id;

  if (page.id === "payroll-close") {
    if (params.get("cycle") === "October") return "close-october";
    const wageet = portal.salaryPayer === "wageet" && portal.salaryEnabled;
    const match = items.find((item) => item.patch?.payrollPhase === portal.payrollPhase && Boolean(item.href.includes("payer=wageet")) === wageet && !item.href.includes("cycle="));
    if (match) return match.id;
  }
  if (page.id === "deductions") {
    if (params.get("empty") === "1") return "deductions-empty";
    if (params.get("missing") === "1" || !portal.femiMatched) return "deductions-missing";
    if (["awaiting-report", "report-check", "wrong-report", "empty-report", "difference", "reconciled", "payroll-check", "response-delayed", "delivery-failed"].includes(portal.payrollPhase)) return "deductions-locked";
    if (portal.deductionDelivery === "api") return "deductions-api";
    return "deductions-matched";
  }
  if (page.id === "withdrawals") {
    if (params.get("empty") === "1") return "tx-empty";
    if (params.get("export") === "1") return "tx-export";
    if (params.get("type") === "Top-up" || params.get("type") === "Funding") return "tx-funding";
    if (params.get("q") === "none") return "tx-unmatched";
    if (params.get("search") === "1" || params.get("q") === "WGT-009142") return "tx-search";
    if (params.get("cycle") === "October") return "tx-october";
    if (params.get("cycle") === "September") return "tx-september";
    if (params.get("cycle") === "All") return "tx-all";
    if (params.get("status") === "Successful") return "tx-successful";
    if (params.get("status") === "Pending") return "tx-pending";
    if (params.get("status") === "Failed") return "tx-failed";
    if (params.get("status") === "Reversed") return "tx-reversed";
    if (params.get("status") === "Adjusted") return "tx-adjusted";
    return "tx-november";
  }
  if (page.id === "withdrawal-detail") {
    if (params.get("reason") === "Employee reports a debit") return "tx-detail-debit";
    if (params.get("reason") === "Check payroll deduction") return "tx-detail-deduction";
    if (params.get("review") === "1") return "tx-detail-review";
    const match = items.find((item) => item.href === pathname);
    if (match) return match.id;
    return items[0]?.id ?? null;
  }
  if (page.id === "salary-payments") {
    if (params.get("cycle") === "October") return "salaries-october";
    if (params.get("cycle") === "September") return "salaries-september";
    if (params.get("cycle") === "All") return "salaries-all";
    if (params.get("receipt") === "1") return "salaries-receipt";
    if (params.get("export") === "1") return "salaries-export";
    if (params.get("retry") === "1") return "salaries-retry-modal";
    if (portal.payrollPhase === "paid" && params.get("view") !== "tracking") return "salaries-november";
    const match = items.find((item) => item.patch?.payrollPhase === portal.payrollPhase && !item.href.includes("cycle=") && !item.href.includes("receipt=") && !item.href.includes("export=") && !item.href.includes("retry="));
    if (match) return match.id;
    return "salaries-empty";
  }
  if (page.id === "payroll-runs") {
    if (params.get("cycle") === "October") return "runs-october";
    if (params.get("cycle") === "September") return "runs-september";
    const wageet = portal.salaryPayer === "wageet" && portal.salaryEnabled;
    const match = items.find((item) => item.patch?.payrollPhase === portal.payrollPhase && Boolean(item.href.includes("payer=wageet")) === wageet && !item.href.includes("cycle="));
    if (match) return match.id;
    return wageet ? "runs-wageet-ready" : "runs-ready";
  }
  if (page.id === "funding") {
    if (portal.fundingPhase === "transfer") return "funding-transfer";
    if (portal.fundingPhase === "expired") return "funding-expired";
    if (portal.fundingPhase === "confirming") return "funding-confirming";
    return "funding-idle";
  }
  if (page.id === "employees") return params.get("view") === "invited" ? "employees-invited" : "employees-all";
  if (page.id === "employee-detail") return params.get("view") === "transactions" ? "employee-transactions" : "employee-overview";
  if (page.id === "records") return params.get("view") === "submissions" ? "records-submissions" : "records-all";
  if (page.id === "upload-review") {
    if (params.get("period") === "past") return "review-past";
    if (params.get("file") === "november") return "review-november";
    if (params.get("fixed") === "amount") return "review-fixed";
    return "review-amount";
  }
  if (page.id === "policy") return params.get("view") === "scheduled" ? "policy-scheduled" : "policy-current";
  if (page.id === "settings-profile") {
    if (params.get("notice") === "pending") return "profile-pending";
    if (params.get("notice") === "updated") return "profile-updated";
    if (params.get("modal") === "edit") return "profile-edit";
    if (params.get("modal") === "email") return "profile-email";
    if (params.get("modal") === "password") return "profile-password";
    if (params.get("modal") === "code") return "profile-code";
    if (params.get("modal") === "current") return "profile-current";
    if (params.get("modal") === "next") return "profile-next";
    if (params.get("modal") === "done") return "profile-done";
    if (params.get("modal") === "reset") return "profile-reset";
    if (params.get("modal") === "reset-sent") return "profile-reset-sent";
    if (params.get("modal") === "recovery") return "profile-recovery";
    return "profile-default";
  }
  if (page.id === "settings-organisation") return pathname.startsWith("/settings/organisation/edit") ? "organisation-edit" : "organisation-default";
  if (page.id === "settings-notifications") {
    if (params.get("combo") === "off") return "notifications-off";
    if (params.get("combo") === "payroll") return "notifications-payroll";
    if (params.get("combo") === "employee-off") return "notifications-employee-off";
    return "notifications-all";
  }
  if (page.id === "settings-audit") {
    if (params.get("action") === "Role assignment") return "audit-action";
    if (params.get("admin") === "Payroll manager") return "audit-admin";
    if (params.get("date") === "This session") return "audit-date";
    if (params.get("email") === "1") return "audit-email";
    return "audit-default";
  }
  if (page.id === "settings-audit-event") return pathname.startsWith("/settings/audit/") ? "audit-event" : "audit-default";
  if (page.id === "settings-payroll") {
    if (params.get("add") === "1") return "payroll-exception";
    if (params.get("frequency") === "Weekly") return "payroll-weekly";
    if (params.get("frequency") === "Daily") return "payroll-daily";
    return "payroll-monthly";
  }
  if (page.id === "settings-payroll-edit") {
    if (params.get("frequency") === "Weekly") return "payroll-edit-weekly";
    if (params.get("frequency") === "Daily") return "payroll-edit-daily";
    return "payroll-edit-monthly";
  }
  if (page.id === "integrations") {
    if (params.get("sources") === "none") return "int-none";
    if (params.get("sources") === "sftp") return "int-sftp-only";
    if (params.get("sources") === "all" && params.get("filter") === "connected") return "int-both-connected";
    if (params.get("sources") === "all") return "int-both";
    if (params.get("search") === "1") return "int-search";
    if (params.get("filter") === "connected") return "int-connected";
    if (params.get("filter") === "offline") return "int-offline";
    return "int-all";
  }
  if (page.id === "integration-api") {
    if (pathname.startsWith("/integrations/api/disconnect")) return "int-api-disconnect";
    if (params.get("error") === "1") return "int-api-error";
    if (params.get("token") === "1" && params.get("expired") === "1") return "int-api-replace";
    if (params.get("token") === "1") return "int-api-token";
    if (params.get("expired") === "1") return "int-api-expired";
    if (params.get("schedule") === "1") return "int-api-schedule";
    if (pathname.startsWith("/integrations/api/configure")) return "int-api-configure";
    return "int-api";
  }
  if (page.id === "integration-sftp") {
    if (pathname.startsWith("/integrations/sftp/disconnect")) return "int-sftp-disconnect";
    if (params.get("error") === "1") return "int-sftp-error";
    if (params.get("token") === "1" && params.get("rejected") === "1") return "int-sftp-replace";
    if (params.get("token") === "1") return "int-sftp-token";
    if (params.get("rejected") === "1") return "int-sftp-rejected";
    if (params.get("schedule") === "1") return "int-sftp-schedule";
    if (pathname.startsWith("/integrations/sftp/configure")) return "int-sftp-configure";
    return "int-sftp";
  }
  if (page.id === "integration-keys") {
    if (pathname.startsWith("/integrations/api/webhook")) return "int-webhook";
    if (params.get("rotate") === "1") return "int-rotate";
    return "int-keys";
  }
  if (page.id === "integration-deliveries") {
    if (params.get("review") === "completed") return "int-history-completed";
    if (params.get("review") === "reviewed") return "int-history-reviewed";
    if (params.get("review") === "partial") return "int-history-partial";
    if (params.get("recovered") === "1") return "int-history-recovered";
    if (params.get("error") === "1") return "int-delivery-retry-error";
    if (params.get("token") === "1") return "int-delivery-retry-token";
    if (pathname.endsWith("/retry")) return "int-delivery-retry";
    if (pathname.endsWith("/d1") && params.get("reviewed") === "1") return "int-delivery-reviewed";
    if (pathname.endsWith("/d1") && params.get("held") === "1") return "int-delivery-held";
    if (pathname.endsWith("/d1")) return "int-delivery-review";
    if (pathname.endsWith("/d2")) return "int-delivery-file";
    if (pathname.endsWith("/d3")) return "int-delivery-failed";
    if (pathname.endsWith("/d4")) return "int-delivery-recovered";
    return "int-history";
  }
  if (page.id === "settings-payments") {
    if (params.get("enabled") === "1") return "payments-enabled";
    if (params.get("conflict") === "1") return "payments-conflict";
    if (params.get("setup") === "1") return "payments-setup";
    return "payments-organisation";
  }
  return exact?.id ?? items[0]?.id ?? null;
}

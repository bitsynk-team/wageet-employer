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
  rolesTeam?: "default" | "first" | "pending";
  policyView?: "default" | "empty" | "first";
  orgSaved?: boolean;
  payrollSaved?: boolean;
  policySaved?: boolean;
  employeesAdded?: boolean;
  banksReady?: boolean;
  recordsSubmitted?: boolean;
  salarySetupStarted?: boolean;
  salarySkipped?: boolean;
  invitationDemo?: "partial" | "complete" | "empty" | "corrected";
  setupBanksDemo?: "default" | "pending" | "ready";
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
  approver?: "Shai Hulud" | "Bola Adebayo";
  orgSaved?: boolean;
  payrollSaved?: boolean;
  policySaved?: boolean;
  employeesAdded?: boolean;
  banksReady?: boolean;
  recordsSubmitted?: boolean;
  salarySetupStarted?: boolean;
  salarySkipped?: boolean;
  setupBanks?: { bankStatus: string }[];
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

function paramsOf(search: string) {
  return new URLSearchParams(search);
}

function group(id: string, label: string, items: UiStateItem[]): UiStateGroup {
  return { id, label, items };
}

const payrollCloseFile: UiStateGroup = group("close-file", "File delivery", [
  { id: "close-ready", label: "Ready to send", href: "/dashboard/payroll-close?state=ready", patch: organisationClose("ready") },
  { id: "close-pending", label: "Pending transfer", href: "/dashboard/payroll-close?state=pending-transfer", patch: organisationClose("pending-transfer") },
  { id: "close-upload-report", label: "Upload report", href: "/dashboard/payroll-close?state=awaiting-report", patch: organisationClose("awaiting-report") },
  { id: "close-report-check", label: "Report check", href: "/dashboard/payroll-close?state=report-check", patch: organisationClose("report-check") },
  { id: "close-wrong-report", label: "Wrong report", href: "/dashboard/payroll-close?state=wrong-report", patch: organisationClose("wrong-report") },
  { id: "close-empty-report", label: "Empty report", href: "/dashboard/payroll-close?state=empty-report", patch: organisationClose("empty-report") },
  { id: "close-difference", label: "Difference", href: "/dashboard/payroll-close?state=difference", patch: organisationClose("difference") },
  { id: "close-reconciled", label: "Reconciled", href: "/dashboard/payroll-close?state=reconciled", patch: organisationClose("reconciled") },
]);

const payrollCloseApi: UiStateGroup = group("close-api", "API delivery", [
  { id: "close-payroll-check", label: "Payroll check", href: "/dashboard/payroll-close?state=payroll-check", patch: organisationClose("payroll-check", "api") },
  { id: "close-delivery-failed", label: "Delivery failed", href: "/dashboard/payroll-close?state=delivery-failed", patch: organisationClose("delivery-failed", "api") },
  { id: "close-response-delayed", label: "Response delayed", href: "/dashboard/payroll-close?state=response-delayed", patch: organisationClose("response-delayed", "api") },
]);

const payrollCloseWageet: UiStateGroup = group("close-wageet", "Wageet payroll close", [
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
]);

const payrollCloseCycle: UiStateGroup = group("close-cycle", "Pay cycle", [
  { id: "close-october", label: "October empty cycle", href: "/dashboard/payroll-close?cycle=October", patch: organisationClose("ready") },
]);

function payrollCloseGroups(search: string, portal?: UiPortalSnapshot): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("cycle") === "October") return [payrollCloseCycle];
  const wageet = params.get("payer") === "wageet" || (portal?.salaryPayer === "wageet" && portal.salaryEnabled);
  if (wageet) return [payrollCloseWageet];
  const state = params.get("state");
  if (state === "payroll-check" || state === "delivery-failed" || state === "response-delayed" || portal?.deductionDelivery === "api") return [payrollCloseApi, payrollCloseCycle];
  return [payrollCloseFile, payrollCloseCycle];
}

const deductionsMatching: UiStateGroup = group("deductions-matching", "Employee matching", [
  { id: "deductions-matched", label: "Matched", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "file", femiMatched: true } },
  { id: "deductions-missing", label: "Missing ID", href: "/integrations/payroll-deductions?missing=1", patch: { ...organisationClose("ready"), femiMatched: false } },
  { id: "deductions-empty", label: "No employees", href: "/integrations/payroll-deductions?empty=1", patch: organisationClose("ready") },
]);

const deductionsDelivery: UiStateGroup = group("deductions-delivery", "Deduction delivery", [
  { id: "deductions-file", label: "File upload", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "file", femiMatched: true } },
  { id: "deductions-api", label: "API delivery", href: "/integrations/payroll-deductions", patch: { ...organisationClose("ready"), deductionDelivery: "api", femiMatched: true } },
]);

const deductionsCycle: UiStateGroup = group("deductions-cycle", "Payroll cycle", [
  { id: "deductions-locked", label: "Locked", href: "/integrations/payroll-deductions", patch: organisationClose("reconciled") },
]);

function deductionsGroups(search: string, portal?: UiPortalSnapshot): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("empty") === "1" || params.get("missing") === "1") return [deductionsMatching];
  if (portal && ["awaiting-report", "report-check", "wrong-report", "empty-report", "difference", "reconciled", "payroll-check", "response-delayed", "delivery-failed"].includes(portal.payrollPhase)) {
    return [deductionsCycle];
  }
  return [deductionsMatching, deductionsDelivery, deductionsCycle];
}

const withdrawalCycle: UiStateGroup = group("withdrawals-cycle", "Pay cycle", [
  { id: "tx-november", label: "November withdrawals", href: "/transactions" },
  { id: "tx-october", label: "October withdrawals", href: "/transactions?cycle=October" },
  { id: "tx-september", label: "September empty cycle", href: "/transactions?cycle=September" },
  { id: "tx-all", label: "All pay cycles", href: "/transactions?cycle=All" },
]);

const withdrawalStatus: UiStateGroup = group("withdrawals-status", "Status filter", [
  { id: "tx-successful", label: "Successful", href: "/transactions?status=Successful" },
  { id: "tx-pending", label: "Pending", href: "/transactions?status=Pending" },
  { id: "tx-failed", label: "Failed payouts", href: "/transactions?status=Failed" },
  { id: "tx-reversed", label: "Reversed", href: "/transactions?status=Reversed" },
  { id: "tx-adjusted", label: "Adjusted", href: "/transactions?status=Adjusted" },
  { id: "tx-unmatched", label: "No matching withdrawals", href: "/transactions?status=Failed&q=none" },
]);

const withdrawalSearch: UiStateGroup = group("withdrawals-search", "Search", [
  { id: "tx-search", label: "Ada search", href: "/transactions?q=WGT-009142&search=1" },
]);

const withdrawalEmpty: UiStateGroup = group("withdrawals-empty", "Empty ledger", [
  { id: "tx-empty", label: "No withdrawals yet", href: "/transactions?empty=1" },
]);

const withdrawalExport: UiStateGroup = group("withdrawals-export", "Export", [
  { id: "tx-export", label: "Export dialog", href: "/transactions?export=1" },
]);

const withdrawalFunding: UiStateGroup = group("withdrawals-funding", "Funding history", [
  { id: "tx-funding", label: "Funding history", href: "/transactions?type=Top-up" },
]);

function withdrawalGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("export") === "1") return [withdrawalExport];
  if (params.get("empty") === "1") return [withdrawalEmpty];
  if (params.get("type") === "Top-up" || params.get("type") === "Funding") return [withdrawalFunding];
  if (params.get("search") === "1" || params.get("q") === "WGT-009142") return [withdrawalSearch];
  if (params.get("q") === "none" || params.get("status")) return [withdrawalStatus];
  if (params.get("cycle")) return [withdrawalCycle];
  return [withdrawalCycle, withdrawalStatus, withdrawalSearch, withdrawalEmpty, withdrawalExport, withdrawalFunding];
}

function withdrawalDetailGroups(pathname: string, search: string): UiStateGroup[] {
  const params = paramsOf(search);
  const details: Record<string, UiStateItem> = {
    "/transactions/wgt-009142": { id: "tx-detail-successful", label: "Successful withdrawal", href: "/transactions/wgt-009142" },
    "/transactions/wgt-009117": { id: "tx-detail-pending", label: "Pending withdrawal", href: "/transactions/wgt-009117" },
    "/transactions/wgt-009128": { id: "tx-detail-failed", label: "Failed withdrawal", href: "/transactions/wgt-009128" },
    "/transactions/wgt-009104": { id: "tx-detail-reversed", label: "Reversed withdrawal", href: "/transactions/wgt-009104" },
    "/transactions/wgt-009086": { id: "tx-detail-adjusted", label: "Adjusted withdrawal", href: "/transactions/wgt-009086" },
    "/transactions/wgt-fd-061": { id: "tx-detail-funding", label: "Funding received", href: "/transactions/wgt-fd-061" },
    "/transactions/wgt-acm-0508": { id: "tx-detail-complete", label: "Review complete", href: "/transactions/wgt-acm-0508" },
  };
  const current = details[pathname] ?? { id: "tx-detail-current", label: "Transaction details", href: pathname };
  const review: UiStateGroup = group("withdrawal-review", "Payout review", [
    { id: "tx-detail-review", label: "Request payout review", href: "/transactions/wgt-009128?review=1" },
    { id: "tx-detail-debit", label: "Debit reason", href: "/transactions/wgt-009128?review=1&reason=Employee%20reports%20a%20debit" },
    { id: "tx-detail-deduction", label: "Deduction reason", href: "/transactions/wgt-009128?review=1&reason=Check%20payroll%20deduction" },
  ]);
  if (pathname === "/transactions/wgt-009128" && params.get("review") === "1") return [review];
  if (pathname === "/transactions/wgt-009128") return [group("withdrawal-detail", "Transaction details", [current]), review];
  return [group("withdrawal-detail", "Transaction details", [current])];
}

const salaryStatus: UiStateGroup = group("salaries-status", "Payment status", [
  { id: "salaries-empty", label: "No payments yet", href: "/transactions/salaries", patch: wageetClose("approval") },
  { id: "salaries-scheduled", label: "Scheduled", href: "/transactions/salaries?state=scheduled", patch: wageetClose("scheduled") },
  { id: "salaries-processing", label: "Processing", href: "/transactions/salaries?state=processing", patch: wageetClose("processing") },
  { id: "salaries-partial", label: "Partially paid", href: "/transactions/salaries?state=partial", patch: wageetClose("partial") },
  { id: "salaries-failed", label: "Failed", href: "/transactions/salaries?state=failed", patch: wageetClose("failed") },
  { id: "salaries-retry", label: "Retry pending", href: "/transactions/salaries?state=retry-pending", patch: wageetClose("retry-pending") },
  { id: "salaries-paid", label: "Paid tracking", href: "/transactions/salaries?state=paid&view=tracking", patch: wageetClose("paid") },
]);

const salaryTracking: UiStateGroup = group("salaries-tracking", "Payment tracking", [
  { id: "salaries-receipt", label: "Payment receipt", href: "/transactions/salaries?state=paid&view=tracking&receipt=1", patch: wageetClose("paid") },
  { id: "salaries-export", label: "Export report", href: "/transactions/salaries?state=paid&view=tracking&export=1", patch: wageetClose("paid") },
  { id: "salaries-retry-modal", label: "Retry payment", href: "/transactions/salaries?state=failed&retry=1", patch: wageetClose("failed") },
]);

const salaryHistory: UiStateGroup = group("salaries-history", "Payment history", [
  { id: "salaries-november", label: "November history", href: "/transactions/salaries?state=paid", patch: wageetClose("paid") },
  { id: "salaries-october", label: "October history", href: "/transactions/salaries?cycle=October", patch: wageetClose("paid") },
  { id: "salaries-september", label: "September history", href: "/transactions/salaries?cycle=September", patch: wageetClose("paid") },
  { id: "salaries-all", label: "All payments", href: "/transactions/salaries?cycle=All&state=paid", patch: wageetClose("paid") },
]);

function salaryGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("receipt") === "1") return [group("salaries-receipt", "Payment receipt", [salaryTracking.items[0]])];
  if (params.get("export") === "1") return [group("salaries-export", "Export report", [salaryTracking.items[1]])];
  if (params.get("retry") === "1") return [group("salaries-retry", "Retry payment", [salaryTracking.items[2]])];
  if (params.get("cycle") === "October" || params.get("cycle") === "September" || params.get("cycle") === "All") return [salaryHistory];
  if (params.get("view") === "tracking") return [salaryStatus, salaryTracking];
  if (params.get("state") === "paid") return [salaryHistory];
  return [salaryStatus, salaryTracking, salaryHistory];
}

const payrollRunsOrganisation: UiStateGroup = group("runs-organisation", "Organisation payroll", [
  { id: "runs-ready", label: "Ready to close", href: "/payroll", patch: organisationClose("ready") },
  { id: "runs-pending", label: "Pending transfer", href: "/payroll?state=pending-transfer", patch: organisationClose("pending-transfer") },
  { id: "runs-awaiting-report", label: "Awaiting report", href: "/payroll?state=awaiting-report", patch: organisationClose("awaiting-report") },
  { id: "runs-reconciled", label: "Reconciled", href: "/payroll?state=reconciled", patch: organisationClose("reconciled") },
]);

const payrollRunsWageet: UiStateGroup = group("runs-wageet", "Wageet payroll", [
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
]);

const payrollRunsHistory: UiStateGroup = group("runs-history", "Payroll history", [
  { id: "runs-october", label: "October history", href: "/payroll?cycle=October", patch: organisationClose("ready") },
  { id: "runs-september", label: "September history", href: "/payroll?cycle=September", patch: organisationClose("ready") },
]);

function payrollRunGroups(search: string, portal?: UiPortalSnapshot): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("cycle") === "October" || params.get("cycle") === "September") return [payrollRunsHistory];
  const wageet = params.get("payer") === "wageet" || (portal?.salaryPayer === "wageet" && portal.salaryEnabled);
  if (wageet) return [payrollRunsWageet, payrollRunsHistory];
  return [payrollRunsOrganisation, payrollRunsHistory];
}

const setupEmpty: UiReviewPatch = {
  orgSaved: false,
  payrollSaved: false,
  policySaved: false,
  employeesAdded: false,
  banksReady: false,
  recordsSubmitted: false,
  fundingPhase: "idle",
  fundingAmount: 0,
  salarySetupStarted: false,
  salarySkipped: false,
  salaryEnabled: false,
  salaryPayer: "organisation",
};

const setupOrgDone: UiReviewPatch = { ...setupEmpty, orgSaved: true, payrollSaved: true, policySaved: true };
const setupEmployeesDone: UiReviewPatch = { ...setupOrgDone, employeesAdded: true, banksReady: true };

const fundingPrepare: UiStateGroup = group("funding-prepare", "Prepare funding", [
  { id: "funding-idle", label: "Prepare funding", href: "/get-started/funding", patch: { fundingPhase: "idle", fundingAmount: 0 } },
  { id: "funding-accounts", label: "Permanent accounts", href: "/get-started/funding?accounts=1", patch: { fundingPhase: "idle", fundingAmount: 0 } },
]);

const fundingTransfer: UiStateGroup = group("funding-transfer", "Transfer account", [
  { id: "funding-transfer", label: "Transfer account", href: "/get-started/funding", patch: { fundingPhase: "transfer", fundingAmount: 50000 } },
  { id: "funding-expired", label: "Account expired", href: "/get-started/funding", patch: { fundingPhase: "expired", fundingAmount: 50000 } },
  { id: "funding-confirming", label: "Confirming transfer", href: "/get-started/funding", patch: { fundingPhase: "confirming", fundingAmount: 50000 } },
]);

function fundingGroups(search: string, portalPhase?: FundingPhase): UiStateGroup[] {
  if (paramsOf(search).get("accounts") === "1") return [group("funding-accounts", "Permanent accounts", fundingPrepare.items.filter((item) => item.id === "funding-accounts"))];
  if (portalPhase === "transfer" || portalPhase === "expired" || portalPhase === "confirming") return [fundingTransfer];
  return [fundingPrepare, fundingTransfer];
}

function getStartedGroups(search: string, portal?: UiPortalSnapshot): UiStateGroup[] {
  const params = paramsOf(search);
  const section = params.get("section");
  const progress = group("setup-progress", "Checklist progress", [
    { id: "setup-empty", label: "Let’s get ready", href: "/get-started", patch: setupEmpty },
    { id: "setup-org", label: "Organization saved", href: "/get-started", patch: { ...setupEmpty, orgSaved: true } },
    { id: "setup-payroll", label: "Payroll saved", href: "/get-started", patch: { ...setupEmpty, orgSaved: true, payrollSaved: true } },
    { id: "setup-org-done", label: "Organization complete", href: "/get-started", patch: setupOrgDone },
    { id: "setup-employees", label: "Employees invited", href: "/get-started?section=employees", patch: { ...setupOrgDone, employeesAdded: true } },
    { id: "setup-banks", label: "Bank details complete", href: "/get-started?section=employees", patch: setupEmployeesDone },
    { id: "setup-records", label: "Records submitted", href: "/get-started?section=earnings", patch: { ...setupEmployeesDone, recordsSubmitted: true } },
    { id: "setup-funded", label: "Funding complete", href: "/get-started?section=earnings", patch: { ...setupEmployeesDone, recordsSubmitted: true, fundingPhase: "done", fundingAmount: 50000 } },
  ]);
  const accordion = group("setup-accordion", "Setup sections", [
    { id: "setup-section-org", label: "Organization Setup", href: "/get-started" },
    { id: "setup-section-employees", label: "Employees Setup", href: "/get-started?section=employees", patch: setupOrgDone },
    { id: "setup-section-earnings", label: "Earnings & Funding", href: "/get-started?section=earnings", patch: setupEmployeesDone },
  ]);
  const salary = group("setup-salary", "Salary payments", [
    { id: "setup-salary-optional", label: "Optional", href: "/get-started?section=earnings", patch: { ...setupEmployeesDone, salarySkipped: false, salarySetupStarted: false, salaryEnabled: false } },
    { id: "setup-salary-skipped", label: "Skipped", href: "/get-started?section=earnings&salary=skipped", patch: { ...setupEmployeesDone, salarySkipped: true, salarySetupStarted: false, salaryEnabled: false, salaryPayer: "organisation" } },
    { id: "setup-salary-progress", label: "In progress", href: "/get-started?section=earnings&salary=resume", patch: { ...setupEmployeesDone, salarySkipped: false, salarySetupStarted: true, salaryEnabled: false, salaryPayer: "wageet" } },
    { id: "setup-salary-api", label: "Connected payroll", href: "/get-started?section=earnings&salary=form", patch: { ...setupEmployeesDone, salarySkipped: false, salarySetupStarted: true, salaryEnabled: false, salaryPayer: "wageet", salarySource: "api" } },
    { id: "setup-salary-file", label: "Salary file", href: "/get-started?section=earnings&salary=file", patch: { ...setupEmployeesDone, salarySkipped: false, salarySetupStarted: true, salaryEnabled: false, salaryPayer: "wageet", salarySource: "file" } },
    { id: "setup-salary-enabled", label: "Enabled", href: "/get-started?section=earnings", patch: { ...setupEmployeesDone, salarySkipped: false, salarySetupStarted: true, salaryEnabled: true, salaryPayer: "wageet" } },
  ]);
  if (section === "earnings" || params.get("salary")) return [accordion, salary, progress];
  if (section === "employees") return [accordion, progress];
  if (portal?.employeesAdded && portal.banksReady) return [accordion, salary, progress];
  return [progress, accordion];
}

const organisationSetup: UiStateGroup = group("org-details", "Organization details", [
  { id: "org-details", label: "Company details", href: "/get-started/organisation" },
  { id: "org-errors", label: "Company errors", href: "/get-started/organisation?error=1" },
  { id: "org-logo-error", label: "Logo error", href: "/get-started/organisation?logo=error" },
]);

function payrollSetupGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  const frequency = params.get("frequency");
  if (params.get("discard") === "1") return [group("payroll-discard", "Discard changes", [{ id: "payroll-discard", label: "Discard payroll", href: "/get-started/payroll?discard=1&frequency=Daily", patch: { payrollFrequency: "Daily" } }])];
  if (params.get("exception") === "1") {
    return [group("payroll-exception", "Cycle exception", [
      { id: "payroll-exception-monthly", label: "Monthly exception", href: "/get-started/payroll?exception=1" },
      { id: "payroll-exception-weekly", label: "Change one week", href: "/get-started/payroll?frequency=Weekly&exception=1", patch: { payrollFrequency: "Weekly" } },
      { id: "payroll-exception-daily", label: "Change one workday", href: "/get-started/payroll?frequency=Daily&exception=1", patch: { payrollFrequency: "Daily" } },
    ])];
  }
  if (params.get("menu") === "1") return [group("payroll-frequency", "Pay frequency", [{ id: "payroll-frequency", label: "Frequency options", href: "/get-started/payroll?menu=1" }])];
  const schedule = group("payroll-schedule", "Payroll cycle", [
    { id: "payroll-monthly", label: "Monthly payroll", href: "/get-started/payroll", patch: { payrollFrequency: "Monthly" } },
    { id: "payroll-weekly", label: "Weekly payroll", href: "/get-started/payroll?frequency=Weekly", patch: { payrollFrequency: "Weekly" } },
    { id: "payroll-daily", label: "Daily payroll", href: "/get-started/payroll?frequency=Daily", patch: { payrollFrequency: "Daily" } },
  ]);
  const menus = group("payroll-menus", "Payroll menus", [
    { id: "payroll-frequency", label: "Frequency options", href: "/get-started/payroll?menu=1" },
    { id: "payroll-discard", label: "Discard payroll", href: `/get-started/payroll?discard=1${frequency ? `&frequency=${frequency}` : ""}` },
    { id: "payroll-exception", label: "Cycle exception", href: `/get-started/payroll?exception=1${frequency ? `&frequency=${frequency}` : ""}` },
  ]);
  return [schedule, menus];
}

function employeeSetupGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("mode") === "sheet") {
    return [group("invite-sheet", "Spreadsheet upload", [
      { id: "invite-sheet", label: "Upload employees", href: "/get-started/employees?mode=sheet" },
      { id: "invite-sheet-error", label: "File error", href: "/get-started/employees?mode=sheet&file=error" },
    ])];
  }
  return [
    group("invite-form", "Employee invitations", [
      { id: "invite-individual", label: "Individual invitation", href: "/get-started/employees" },
      { id: "invite-ready", label: "Multiple invitations", href: "/get-started/employees?rows=3" },
      { id: "invite-error", label: "Invitation error", href: "/get-started/employees?error=1" },
      { id: "invite-sheet", label: "Upload employees", href: "/get-started/employees?mode=sheet" },
    ]),
    group("invite-bank", "Bank menu", [
      { id: "invite-bank-menu", label: "Bank options", href: "/get-started/employees?bank=1" },
    ]),
  ];
}

const invitationResults: UiStateGroup = group("invite-results", "Invitation results", [
  { id: "invite-results-partial", label: "Partial import", href: "/get-started/employees/results?demo=partial", patch: { invitationDemo: "partial", employeesAdded: true } },
  { id: "invite-results-complete", label: "Complete import", href: "/get-started/employees/results?demo=complete", patch: { invitationDemo: "complete", employeesAdded: true } },
  { id: "invite-results-correct", label: "Correct row", href: "/get-started/employees/results?demo=correct", patch: { invitationDemo: "partial", employeesAdded: true } },
  { id: "invite-results-corrected", label: "Corrected import", href: "/get-started/employees/results?demo=corrected", patch: { invitationDemo: "corrected", employeesAdded: true } },
]);

function bankSetupGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("modal") === "1" || params.get("menu") === "1" || params.get("entered") === "1" || params.get("invalid") === "1" || params.get("review") === "1") {
    return [group("bank-modal", "Bank details", [
      { id: "bank-modal", label: "Bank details", href: "/get-started/banks?modal=1", patch: { setupBanksDemo: "default" } },
      { id: "bank-options", label: "Bank options", href: "/get-started/banks?menu=1", patch: { setupBanksDemo: "default" } },
      { id: "bank-entered", label: "Account entered", href: "/get-started/banks?entered=1", patch: { setupBanksDemo: "default" } },
      { id: "bank-invalid", label: "Bank validation", href: "/get-started/banks?invalid=1", patch: { setupBanksDemo: "default" } },
      { id: "bank-review", label: "Bank correction", href: "/get-started/banks?review=1", patch: { setupBanksDemo: "default" } },
    ])];
  }
  return [group("bank-table", "Bank details", [
    { id: "bank-table", label: "Missing accounts", href: "/get-started/banks", patch: { setupBanksDemo: "default" } },
    { id: "bank-pending", label: "Verification pending", href: "/get-started/banks", patch: { setupBanksDemo: "pending" } },
    { id: "bank-ready", label: "Banks verified", href: "/get-started/banks", patch: { setupBanksDemo: "ready" } },
    { id: "bank-modal", label: "Add bank details", href: "/get-started/banks?modal=1", patch: { setupBanksDemo: "default" } },
  ])];
}

function recordsSetupGroups(search: string): UiStateGroup[] {
  if (paramsOf(search).get("error") === "1") return [group("records-error", "File error", [{ id: "records-file-error", label: "File error", href: "/get-started/records?error=1" }])];
  return [group("records-upload", "Work records file", [
    { id: "records-upload", label: "Upload earnings", href: "/get-started/records" },
    { id: "records-file-error", label: "File error", href: "/get-started/records?error=1" },
  ])];
}

function recordsReviewGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("fix") === "1") return [group("records-fix", "Correct date", [{ id: "records-fix", label: "Correct date", href: "/get-started/records/review?fix=1" }])];
  if (params.get("ready") === "1") return [group("records-ready", "Validated earnings", [{ id: "records-ready", label: "Validated earnings", href: "/get-started/records/review?ready=1" }])];
  if (params.get("status") === "1") return [group("records-status", "Record status", [{ id: "records-status", label: "Record status", href: "/get-started/records/review?status=1" }])];
  return [group("records-review", "Spreadsheet review", [
    { id: "records-review", label: "Imported earnings", href: "/get-started/records/review" },
    { id: "records-fix", label: "Correct date", href: "/get-started/records/review?fix=1" },
    { id: "records-ready", label: "Validated earnings", href: "/get-started/records/review?ready=1" },
    { id: "records-status", label: "Record status", href: "/get-started/records/review?status=1" },
  ])];
}

const employeeDirectory: UiStateGroup = group("employees-directory", "Employee directory", [
  { id: "employees-all", label: "All employees", href: "/employees" },
  { id: "employees-active", label: "Active employees", href: "/employees?status=Active" },
  { id: "employees-inactive", label: "Inactive employees", href: "/employees?status=Inactive" },
  { id: "employees-sort-az", label: "Name A–Z", href: "/employees?sort=az" },
  { id: "employees-sort-za", label: "Name Z–A", href: "/employees?sort=za" },
  { id: "employees-empty", label: "No matches", href: "/employees?q=zzzz" },
]);

const employeeInvites: UiStateGroup = group("employees-invited", "Invited employees", [
  { id: "employees-invited", label: "Invited", href: "/employees?view=invited" },
  { id: "employees-pending", label: "Pending invites", href: "/employees?view=invited&status=Pending" },
  { id: "employees-failed", label: "Failed invitations", href: "/employees?view=invited&status=Delivery%20failed" },
]);

const employeeInvite: UiStateGroup = group("employees-invite", "Invite employee", [
  { id: "employees-invite", label: "Add employee", href: "/employees?invite=1" },
  { id: "employees-invite-required", label: "Required details", href: "/employees?invite=1&error=required" },
  { id: "employees-invite-account", label: "Account not verified", href: "/employees?invite=1&error=account" },
  { id: "employees-invite-two", label: "Two employees", href: "/employees?invite=1&rows=2" },
  { id: "employees-invite-sent", label: "Invitation sent", href: "/employees?view=invited&sent=1" },
]);

const employeeExport: UiStateGroup = group("employees-export", "Export employees", [
  { id: "employees-export", label: "Export employees", href: "/employees?export=1" },
  { id: "employees-exported-csv", label: "Employee CSV ready", href: "/employees?exported=csv" },
  { id: "employees-exported-pdf", label: "Employee PDF ready", href: "/employees?exported=pdf" },
]);

const employeeInviteExport: UiStateGroup = group("employees-export-invites", "Export invitations", [
  { id: "employees-export-invites", label: "Export invitations", href: "/employees?view=invited&export=1" },
  { id: "employees-exported-invite-csv", label: "Invitation CSV ready", href: "/employees?view=invited&exported=csv" },
  { id: "employees-exported-invite-pdf", label: "Invitation PDF ready", href: "/employees?view=invited&exported=pdf" },
]);

function employeeGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  const invited = params.get("view") === "invited";
  if (params.get("invite") === "1" || params.get("sent") === "1") return [employeeInvite];
  if (params.get("export") === "1" || params.get("exported")) return [invited ? employeeInviteExport : employeeExport];
  if (invited) return [employeeInvites, employeeInvite, employeeInviteExport];
  return [employeeDirectory, employeeInvite, employeeExport];
}

const recordOverview: UiStateGroup = group("records-overview", "Earnings overview", [
  { id: "records-overview", label: "All work records", href: "/work-records" },
  { id: "records-caught-up", label: "Needs attention cleared", href: "/work-records?attention=0" },
  { id: "records-manual-empty", label: "Waiting for first upload", href: "/work-records?manual=none" },
  { id: "records-sources-empty", label: "No earnings sources", href: "/work-records?sources=none" },
]);

const recordNotices: UiStateGroup = group("records-notices", "Overview notices", [
  { id: "records-saved", label: "Correction saved", href: "/work-records?saved=1" },
  { id: "records-posted-amount", label: "Earnings posted", href: "/work-records?posted=amount" },
  { id: "records-overdue", label: "Payroll delivery overdue", href: "/work-records?overdue=1" },
]);

function recordOverviewGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("saved") === "1" || params.get("posted") === "amount" || params.get("overdue") === "1") return [recordNotices];
  return [recordOverview, recordNotices];
}

const recordDirectory: UiStateGroup = group("records-directory", "Record directory", [
  { id: "records-all", label: "All records", href: "/work-records/all" },
  { id: "records-oldest", label: "Oldest first", href: "/work-records/all?sort=oldest" },
  { id: "records-confirmed", label: "Confirmed filter", href: "/work-records/all?status=Confirmed" },
  { id: "records-corrected", label: "Corrected filter", href: "/work-records/all?status=Corrected" },
  { id: "records-search", label: "Search results", href: "/work-records/all?q=EMP002" },
  { id: "records-empty", label: "No records", href: "/work-records/all?empty=1" },
]);

const recordSubmissions: UiStateGroup = group("records-submissions", "Submissions", [
  { id: "records-submissions", label: "Submissions", href: "/work-records/all?view=submissions" },
  { id: "records-posted", label: "Imported records", href: "/work-records/all?posted=contract" },
  { id: "records-past-posted", label: "Past record posted", href: "/work-records/all?posted=past" },
]);

const recordAdd: UiStateGroup = group("records-add", "Add record", [
  { id: "records-add", label: "Add record", href: "/work-records/all?add=1" },
  { id: "records-past-add", label: "Past-period record", href: "/work-records/all?add=1&past=1" },
  { id: "records-added", label: "Record added", href: "/work-records/all?added=1" },
]);

const recordExport: UiStateGroup = group("records-export", "Export records", [
  { id: "records-export", label: "Export records", href: "/work-records/all?export=1" },
]);

const recordDetail: UiStateGroup = group("records-detail", "Work record", [
  { id: "records-detail", label: "Work record", href: "/work-records/all?record=r3" },
  { id: "records-correct", label: "Correct record", href: "/work-records/all?record=r3&correct=1" },
]);

function recordGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("add") === "1" || params.get("added") === "1") return [recordAdd];
  if (params.get("export") === "1") return [recordExport];
  if (params.get("record") && params.get("correct") === "1") return [group("records-correct", "Correct record", [recordDetail.items[1]])];
  if (params.get("record")) return [recordDetail];
  if (params.get("view") === "submissions" || params.get("posted")) return [recordSubmissions];
  return [recordDirectory, recordSubmissions, recordAdd, recordExport, recordDetail];
}

const reviewFile: UiStateGroup = group("upload-review", "Spreadsheet review", [
  { id: "review-amount", label: "Amount errors", href: "/work-records/upload/review" },
  { id: "review-fixed", label: "Amount corrected", href: "/work-records/upload/review?fixed=amount" },
  { id: "review-november", label: "November file", href: "/work-records/upload/review?file=november" },
  { id: "review-validated", label: "Validated rows", href: "/work-records/upload/review?file=november&fixed=1" },
  { id: "review-past", label: "Past period", href: "/work-records/upload/review?period=past" },
]);

const reviewFix: UiStateGroup = group("upload-fix", "Fix unmatched row", [
  { id: "review-fix", label: "Fix unmatched row", href: "/work-records/upload/review?file=november&fix=1" },
]);

function reviewGroups(search: string): UiStateGroup[] {
  return paramsOf(search).get("fix") === "1" ? [reviewFix] : [reviewFile, reviewFix];
}

const uploadGroups: UiStateGroup[] = [
  group("upload-file", "Spreadsheet upload", [
    { id: "upload-default", label: "Upload work records", href: "/work-records/upload" },
    { id: "upload-invalid", label: "Invalid file", href: "/work-records/upload?invalid=1" },
    { id: "upload-template", label: "Record template", href: "/work-records/upload?template=1" },
  ]),
];

const salaryAccrualGroups: UiStateGroup[] = [
  group("salary-accrual", "Salary accrual", [
    { id: "salary-calendar", label: "Calendar days", href: "/work-records/salary" },
    { id: "salary-weekdays", label: "Scheduled weekdays", href: "/work-records/salary?basis=weekdays" },
  ]),
];

const syncGroups: UiStateGroup[] = [
  group("payroll-sync", "Payroll sync", [
    { id: "sync-held", label: "Held rows", href: "/work-records/sync" },
    { id: "sync-healthy", label: "Healthy sync", href: "/work-records/sync?held=0" },
  ]),
];

const manualGroups: UiStateGroup[] = [
  group("manual-uploads", "Manual uploads", [
    { id: "manual-ready", label: "Upload schedule", href: "/work-records/manual" },
    { id: "manual-awaiting", label: "Awaiting upload", href: "/work-records/manual?upload=none" },
  ]),
];

const confirmedBasis: UiStateGroup = group("confirmed-basis", "Accrual basis", [
  { id: "confirmed-calendar", label: "Confirmed earnings", href: "/work-records/confirmed" },
  { id: "confirmed-weekdays", label: "Weekday accrual", href: "/work-records/confirmed?basis=weekdays" },
]);

const confirmedViews: UiStateGroup = group("confirmed-views", "Earnings view", [
  { id: "confirmed-salary", label: "Salary earnings", href: "/work-records/confirmed?view=salary" },
  { id: "confirmed-matched", label: "Matched earnings", href: "/work-records/confirmed?view=matched" },
  { id: "confirmed-uploaded", label: "Uploaded earnings", href: "/work-records/confirmed?view=uploaded" },
]);

function confirmedGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("view")) return [confirmedViews];
  if (params.get("basis") === "weekdays") return [confirmedBasis];
  return [confirmedBasis, confirmedViews];
}

const policyDefault = { policyView: "default" as const };
const policyEmpty = { policyView: "empty" as const };
const policyFirst = { policyView: "first" as const };

const policyVersions: UiStateGroup = group("policy-versions", "Policy versions", [
  { id: "policy-current", label: "Current policy", href: "/access-policy", patch: policyDefault },
  { id: "policy-scheduled", label: "Scheduled policy", href: "/access-policy?view=scheduled", patch: policyDefault },
  { id: "policy-empty", label: "No access policy yet", href: "/access-policy?view=empty", patch: policyEmpty },
  { id: "policy-first", label: "First scheduled policy", href: "/access-policy?view=scheduled&first=1", patch: policyFirst },
]);

const policyCancel: UiStateGroup = group("policy-cancel", "Cancel schedule", [
  { id: "policy-cancel", label: "Cancel schedule", href: "/access-policy?view=scheduled&cancel=1", patch: policyDefault },
  { id: "policy-cancel-first", label: "Cancel first schedule", href: "/access-policy?view=scheduled&cancel=1&first=1", patch: policyFirst },
]);

function policyOverviewGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("cancel") === "1" && params.get("first") === "1") return [group("policy-cancel", "Cancel schedule", [policyCancel.items[1]])];
  if (params.get("cancel") === "1") return [group("policy-cancel", "Cancel schedule", [policyCancel.items[0]])];
  if (params.get("view") === "empty") return [group("policy-versions", "Policy versions", [policyVersions.items[2]])];
  if (params.get("first") === "1") return [group("policy-versions", "Policy versions", [policyVersions.items[3]]), group("policy-cancel", "Cancel schedule", [policyCancel.items[1]])];
  if (params.get("view") === "scheduled") return [group("policy-versions", "Policy versions", [policyVersions.items[0], policyVersions.items[1]]), group("policy-cancel", "Cancel schedule", [policyCancel.items[0]])];
  return [policyVersions];
}

function policyValidationItems(query: string): UiStateItem[] {
  const prefix = query ? `${query}&` : "";
  return [
    { id: "policy-edit-errors", label: "Policy errors", href: `/access-policy/edit?${prefix}error=all`, patch: policyDefault },
    { id: "policy-edit-percentage", label: "Percentage error", href: `/access-policy/edit?${prefix}error=percentage`, patch: policyDefault },
    { id: "policy-edit-transaction", label: "Transaction error", href: `/access-policy/edit?${prefix}error=transaction`, patch: policyDefault },
    { id: "policy-edit-daily", label: "Daily error", href: `/access-policy/edit?${prefix}error=daily`, patch: policyDefault },
    { id: "policy-edit-cycle", label: "Cycle error", href: `/access-policy/edit?${prefix}error=cycle`, patch: policyDefault },
    { id: "policy-edit-minimum", label: "Minimum error", href: `/access-policy/edit?${prefix}error=minimum`, patch: policyDefault },
    { id: "policy-edit-requests", label: "Request error", href: `/access-policy/edit?${prefix}error=requests`, patch: policyDefault },
  ];
}

function policyEditGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("from") === "setup") {
    if (params.get("discard") === "1") return [group("policy-setup-discard", "Discard changes", [{ id: "policy-edit-discard-setup", label: "Discard setup", href: "/access-policy/edit?from=setup&discard=1", patch: policyDefault }])];
    if (params.get("error")) return [group("policy-validation", "Validation", policyValidationItems("from=setup"))];
    return [
      group("policy-setup", "Setup policy", [{ id: "policy-edit-setup", label: "Setup policy", href: "/access-policy/edit?from=setup", patch: policyDefault }]),
      group("policy-validation", "Validation", policyValidationItems("from=setup")),
      group("policy-setup-discard", "Discard changes", [{ id: "policy-edit-discard-setup", label: "Discard setup", href: "/access-policy/edit?from=setup&discard=1", patch: policyDefault }]),
    ];
  }
  if (params.get("create") === "1") {
    if (params.get("discard") === "1") return [group("policy-create-discard", "Discard changes", [{ id: "policy-edit-discard-create", label: "Discard creation", href: "/access-policy/edit?create=1&discard=1", patch: policyEmpty }])];
    if (params.get("error")) return [group("policy-validation", "Validation", policyValidationItems("create=1").map((item) => ({ ...item, patch: policyEmpty })))];
    return [
      group("policy-create", "Create policy", [{ id: "policy-edit-create", label: "Create policy", href: "/access-policy/edit?create=1", patch: policyEmpty }]),
      group("policy-validation", "Validation", policyValidationItems("create=1").map((item) => ({ ...item, patch: policyEmpty }))),
      group("policy-create-discard", "Discard changes", [{ id: "policy-edit-discard-create", label: "Discard creation", href: "/access-policy/edit?create=1&discard=1", patch: policyEmpty }]),
    ];
  }
  if (params.get("schedule") === "1") {
    if (params.get("discard") === "1") {
      return [group("policy-scheduled-discard", "Discard changes", [
        { id: "policy-edit-discard-scheduled", label: "Discard scheduled", href: "/access-policy/edit?schedule=1&discard=1", patch: policyDefault },
        { id: "policy-edit-discard-retry-scheduled", label: "Discard retry", href: "/access-policy/edit?schedule=1&saveError=1&discard=1", patch: policyDefault },
      ])];
    }
    if (params.get("saveError") === "1") {
      return [
        group("policy-save", "Save policy", [{ id: "policy-edit-save-error-scheduled", label: "Save error", href: "/access-policy/edit?schedule=1&saveError=1", patch: policyDefault }]),
        group("policy-scheduled-discard", "Discard changes", [{ id: "policy-edit-discard-retry-scheduled", label: "Discard retry", href: "/access-policy/edit?schedule=1&saveError=1&discard=1", patch: policyDefault }]),
      ];
    }
    if (params.get("error")) return [group("policy-validation", "Validation", policyValidationItems("schedule=1"))];
    return [
      group("policy-scheduled-edit", "Scheduled rules", [{ id: "policy-edit-scheduled", label: "Scheduled rules", href: "/access-policy/edit?schedule=1", patch: policyDefault }]),
      group("policy-validation", "Validation", policyValidationItems("schedule=1")),
      group("policy-save", "Save policy", [{ id: "policy-edit-save-error-scheduled", label: "Save error", href: "/access-policy/edit?schedule=1&saveError=1", patch: policyDefault }]),
      group("policy-scheduled-discard", "Discard changes", [
        { id: "policy-edit-discard-scheduled", label: "Discard scheduled", href: "/access-policy/edit?schedule=1&discard=1", patch: policyDefault },
        { id: "policy-edit-discard-retry-scheduled", label: "Discard retry", href: "/access-policy/edit?schedule=1&saveError=1&discard=1", patch: policyDefault },
      ]),
    ];
  }
  if (params.get("discard") === "1") {
    return [group("policy-discard", "Discard changes", [
      { id: "policy-edit-discard", label: "Discard changes", href: "/access-policy/edit?discard=1", patch: policyDefault },
      { id: "policy-edit-discard-retry", label: "Discard retry", href: "/access-policy/edit?saveError=1&discard=1", patch: policyDefault },
    ])];
  }
  if (params.get("saveError") === "1") {
    return [
      group("policy-save", "Save policy", [{ id: "policy-edit-save-error", label: "Save error", href: "/access-policy/edit?saveError=1", patch: policyDefault }]),
      group("policy-discard", "Discard changes", [{ id: "policy-edit-discard-retry", label: "Discard retry", href: "/access-policy/edit?saveError=1&discard=1", patch: policyDefault }]),
    ];
  }
  if (params.get("error")) return [group("policy-validation", "Validation", policyValidationItems(""))];
  return [
    group("policy-edit", "Current rules", [{ id: "policy-edit-current", label: "Current rules", href: "/access-policy/edit", patch: policyDefault }]),
    group("policy-validation", "Validation", policyValidationItems("")),
    group("policy-save", "Save policy", [{ id: "policy-edit-save-error", label: "Save error", href: "/access-policy/edit?saveError=1", patch: policyDefault }]),
    group("policy-discard", "Discard changes", [
      { id: "policy-edit-discard", label: "Discard changes", href: "/access-policy/edit?discard=1", patch: policyDefault },
      { id: "policy-edit-discard-retry", label: "Discard retry", href: "/access-policy/edit?saveError=1&discard=1", patch: policyDefault },
    ]),
  ];
}

const policyPreviewMenu: UiStateGroup = group("policy-preview-menu", "Scenario menu", [
  { id: "policy-preview-full", label: "Full employer allowance", href: "/access-policy/preview", patch: policyDefault },
  { id: "policy-preview-menu", label: "Scenario menu", href: "/access-policy/preview?menu=1", patch: policyDefault },
]);

const policyPreviewAllowance: UiStateGroup = group("policy-preview-allowance", "Allowance scenarios", [
  { id: "policy-preview-personal", label: "Personal limits locked", href: "/access-policy/preview?scenario=personal", patch: policyDefault },
  { id: "policy-preview-pending", label: "Withdrawal pending", href: "/access-policy/preview?scenario=pending", patch: policyDefault },
  { id: "policy-preview-daily", label: "Daily limit partly used", href: "/access-policy/preview?scenario=daily", patch: policyDefault },
]);

const policyPreviewLimits: UiStateGroup = group("policy-preview-limits", "Limit outcomes", [
  { id: "policy-preview-missing", label: "Receiving account missing", href: "/access-policy/preview?scenario=missing", patch: policyDefault },
  { id: "policy-preview-cutoff", label: "Payroll cut-off reached", href: "/access-policy/preview?scenario=cutoff", patch: policyDefault },
  { id: "policy-preview-count", label: "Withdrawal count reached", href: "/access-policy/preview?scenario=count", patch: policyDefault },
  { id: "policy-preview-hired", label: "Recently hired employee", href: "/access-policy/preview?scenario=hired", patch: policyDefault },
]);

function policyPreviewGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("menu") === "1") return [policyPreviewMenu];
  const scenario = params.get("scenario");
  if (scenario === "personal" || scenario === "pending" || scenario === "daily") return [policyPreviewAllowance];
  if (scenario === "missing" || scenario === "cutoff" || scenario === "count" || scenario === "hired") return [policyPreviewLimits];
  return [policyPreviewMenu, policyPreviewAllowance, policyPreviewLimits];
}

function employeeDetailGroups(pathname: string, search: string): UiStateGroup[] {
  const params = paramsOf(search);
  const overview = group("employee-detail", "Employee details", [
    { id: "employee-overview", label: "Overview", href: pathname },
    { id: "employee-october", label: "October overview", href: `${pathname}?cycle=october` },
    { id: "employee-september", label: "September overview", href: `${pathname}?cycle=september` },
  ]);
  const transactions = group("employee-transactions", "Transactions", [
    { id: "employee-transactions", label: "Transactions", href: `${pathname}?view=transactions` },
    { id: "employee-october-tx", label: "October withdrawals", href: `${pathname}?view=transactions&cycle=october` },
    { id: "employee-september-tx", label: "September withdrawals", href: `${pathname}?view=transactions&cycle=september` },
  ]);
  const invitation = group("employee-invitation", "Invitation", [
    { id: "employee-invitation", label: "Invitation details", href: `${pathname}?view=invitation` },
    { id: "employee-email", label: "Correct email", href: `${pathname}?view=invitation&dialog=email` },
  ]);
  const employment = group("employee-employment", "Employment", [
    { id: "employee-edit", label: "Edit employment", href: `${pathname}?edit=1` },
    { id: "employee-linked", label: "Linked workplace", href: `${pathname}?dialog=linked` },
  ]);
  const access = group("employee-access", "Access", [
    { id: "employee-end", label: "End access", href: `${pathname}?dialog=end` },
    { id: "employee-restore", label: "Restore access", href: `${pathname}?dialog=restore` },
  ]);
  const bank = group("employee-bank", "Bank details", [
    { id: "employee-bank", label: "Bank details", href: `${pathname}?dialog=bank` },
    { id: "employee-verify", label: "Verify recipient", href: `${pathname}?dialog=verify` },
    { id: "employee-unverified", label: "Unverified account", href: `${pathname}?dialog=unverified` },
  ]);
  const receipts = group("employee-receipts", "Receipts", [
    { id: "employee-receipt", label: "Withdrawal receipt", href: `${pathname}?view=transactions&receipt=success` },
    { id: "employee-failed-receipt", label: "Failed receipt", href: `${pathname}?view=transactions&cycle=october&receipt=failed` },
  ]);
  if (params.get("edit") === "1" || params.get("dialog") === "linked") return [employment];
  if (params.get("dialog") === "end" || params.get("dialog") === "restore") return [access];
  if (params.get("dialog") === "bank" || params.get("dialog") === "verify" || params.get("dialog") === "unverified") return [bank];
  if (params.get("dialog") === "email") return [invitation];
  if (params.get("receipt")) return [receipts];
  if (params.get("view") === "invitation") return [invitation];
  if (params.get("view") === "transactions") return [transactions, receipts];
  return [overview, transactions, invitation, employment, access, bank];
}

const settingsProfileViews: UiStateGroup = group("profile-views", "Profile & security", [
  { id: "profile-default", label: "Profile & security", href: "/settings" },
  { id: "profile-pending", label: "Awaiting verification", href: "/settings?notice=pending" },
  { id: "profile-updated", label: "Sign-in email updated", href: "/settings?notice=updated" },
]);

const settingsProfileModals: UiStateGroup = group("profile-modals", "Account dialogs", [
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
]);

function settingsProfileGroups(search: string): UiStateGroup[] {
  const modal = paramsOf(search).get("modal");
  if (modal) {
    const item = settingsProfileModals.items.find((entry) => entry.href.endsWith(`modal=${modal}`));
    return [group("profile-modals", "Account dialogs", item ? [item] : settingsProfileModals.items)];
  }
  return [settingsProfileViews, settingsProfileModals];
}

const settingsOrganisationGroups: UiStateGroup[] = [
  group("organisation-views", "Organisation", [
    { id: "organisation-default", label: "Organisation details", href: "/settings/organisation" },
  ]),
];

const settingsNotificationGroups: UiStateGroup[] = [
  group("notification-combos", "Email alerts", [
    { id: "notifications-all", label: "All optional alerts on", href: "/settings/notifications" },
    { id: "notifications-off", label: "Optional off", href: "/settings/notifications?combo=off" },
    { id: "notifications-payroll", label: "Payroll only", href: "/settings/notifications?combo=payroll" },
    { id: "notifications-employee-off", label: "Employee off", href: "/settings/notifications?combo=employee-off" },
  ]),
];

const settingsAuditGroups: UiStateGroup[] = [
  group("audit-views", "Audit log", [
    { id: "audit-default", label: "All recorded events", href: "/settings/audit" },
    { id: "audit-action", label: "Role assignment filter", href: "/settings/audit?action=Role%20assignment" },
    { id: "audit-admin", label: "Payroll manager filter", href: "/settings/audit?admin=Payroll%20manager" },
    { id: "audit-date", label: "This session", href: "/settings/audit?date=This%20session" },
    { id: "audit-email", label: "Sign-in email changed", href: "/settings/audit?email=1" },
  ]),
];

const settingsPayrollFrequency: UiStateGroup = group("payroll-schedule", "Payroll schedule", [
  { id: "payroll-monthly", label: "Monthly schedule", href: "/settings/payroll?frequency=Monthly", patch: { payrollFrequency: "Monthly" } },
  { id: "payroll-weekly", label: "Weekly schedule", href: "/settings/payroll?frequency=Weekly", patch: { payrollFrequency: "Weekly" } },
  { id: "payroll-daily", label: "Daily schedule", href: "/settings/payroll?frequency=Daily", patch: { payrollFrequency: "Daily" } },
]);

const settingsPayrollException: UiStateGroup = group("payroll-exception", "Monthly exception", [
  { id: "payroll-exception", label: "Add monthly exception", href: "/settings/payroll?add=1", patch: { payrollFrequency: "Monthly" } },
]);

function settingsPayrollGroups(search: string): UiStateGroup[] {
  return paramsOf(search).get("add") === "1" ? [settingsPayrollException] : [settingsPayrollFrequency, settingsPayrollException];
}

const settingsPayrollEditGroups: UiStateGroup[] = [
  group("payroll-edit", "Edit schedule", [
    { id: "payroll-edit-monthly", label: "Monthly frequency", href: "/settings/payroll/edit?frequency=Monthly", patch: { payrollFrequency: "Monthly" } },
    { id: "payroll-edit-weekly", label: "Weekly frequency", href: "/settings/payroll/edit?frequency=Weekly", patch: { payrollFrequency: "Weekly" } },
    { id: "payroll-edit-daily", label: "Daily frequency", href: "/settings/payroll/edit?frequency=Daily", patch: { payrollFrequency: "Daily" } },
  ]),
];

const integrationFilter: UiStateGroup = group("integration-filter", "Connection filter", [
  { id: "int-all", label: "All sources", href: "/integrations", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
  { id: "int-connected", label: "Connected", href: "/integrations?filter=connected", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
  { id: "int-offline", label: "Not connected", href: "/integrations?filter=offline", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
]);

const integrationSearch: UiStateGroup = group("integration-search", "Search", [
  { id: "int-search", label: "Find a source", href: "/integrations?search=1", patch: { integrationApi: "Connected", integrationSftp: "Not connected" } },
]);

const integrationSources: UiStateGroup = group("integration-sources", "Connected sources", [
  { id: "int-none", label: "None connected", href: "/integrations?filter=connected&sources=none", patch: { integrationApi: "Not connected", integrationSftp: "Not connected" } },
  { id: "int-sftp-only", label: "Transfer only", href: "/integrations?sources=sftp", patch: { integrationApi: "Not connected", integrationSftp: "Connected" } },
  { id: "int-both-connected", label: "Both sources", href: "/integrations?filter=connected&sources=all", patch: { integrationApi: "Connected", integrationSftp: "Connected" } },
  { id: "int-both", label: "All connected", href: "/integrations?filter=offline&sources=all", patch: { integrationApi: "Connected", integrationSftp: "Connected" } },
]);

function integrationGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("search") === "1") return [integrationSearch];
  if (params.get("sources")) return [integrationSources];
  if (params.get("filter")) return [integrationFilter];
  return [integrationFilter, integrationSearch, integrationSources];
}

const integrationAddGroups: UiStateGroup[] = [
  group("integration-add", "Add integration", [{ id: "int-add", label: "Add integration", href: "/integrations/add" }]),
];

const integrationApiConfigure: UiStateGroup = group("api-configure", "Configure API", [
  { id: "int-api-configure", label: "Configure API", href: "/integrations/api/configure" },
  { id: "int-api-schedule", label: "Delivery schedule", href: "/integrations/api/configure?schedule=1" },
]);

const integrationApiToken: UiStateGroup = group("api-token", "Access token", [
  { id: "int-api-token", label: "Update access token", href: "/integrations/api/configure?token=1" },
  { id: "int-api-expired", label: "Expired token", href: "/integrations/api/configure?expired=1" },
  { id: "int-api-replace", label: "Replacement token", href: "/integrations/api/configure?expired=1&token=1" },
]);

const integrationApiTest: UiStateGroup = group("api-test", "Connection test", [
  { id: "int-api-error", label: "Connection test failed", href: "/integrations/api/configure?error=1" },
]);

function integrationApiConfigureGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("schedule") === "1") return [group("api-configure", "Configure API", [integrationApiConfigure.items[1]])];
  if (params.get("token") === "1" || params.get("expired") === "1") return [integrationApiToken];
  if (params.get("error") === "1") return [integrationApiTest];
  return [integrationApiConfigure, integrationApiToken, integrationApiTest];
}

const integrationSftpConfigure: UiStateGroup = group("sftp-configure", "Configure SFTP", [
  { id: "int-sftp-configure", label: "Configure SFTP", href: "/integrations/sftp/configure" },
  { id: "int-sftp-schedule", label: "Delivery schedule", href: "/integrations/sftp/configure?schedule=1" },
]);

const integrationSftpKey: UiStateGroup = group("sftp-key", "SSH credential", [
  { id: "int-sftp-token", label: "Update SSH credential", href: "/integrations/sftp/configure?token=1" },
  { id: "int-sftp-rejected", label: "Rejected key", href: "/integrations/sftp/configure?rejected=1" },
  { id: "int-sftp-replace", label: "Replacement key", href: "/integrations/sftp/configure?rejected=1&token=1" },
]);

const integrationSftpTest: UiStateGroup = group("sftp-test", "Connection test", [
  { id: "int-sftp-error", label: "Connection test failed", href: "/integrations/sftp/configure?error=1" },
]);

function integrationSftpConfigureGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("schedule") === "1") return [group("sftp-configure", "Configure SFTP", [integrationSftpConfigure.items[1]])];
  if (params.get("token") === "1" || params.get("rejected") === "1") return [integrationSftpKey];
  if (params.get("error") === "1") return [integrationSftpTest];
  return [integrationSftpConfigure, integrationSftpKey, integrationSftpTest];
}

const integrationKeyGroups: UiStateGroup[] = [
  group("integration-keys", "API keys", [
    { id: "int-keys", label: "API keys & webhooks", href: "/integrations/api/keys" },
    { id: "int-rotate", label: "Rotate key", href: "/integrations/api/keys?rotate=1" },
  ]),
];

function integrationKeyGroupsFor(search: string): UiStateGroup[] {
  if (paramsOf(search).get("rotate") === "1") return [group("integration-rotate", "Rotate key", [integrationKeyGroups[0].items[1]])];
  return integrationKeyGroups;
}

const integrationDeliveryHistory: UiStateGroup = group("integration-deliveries", "Delivery history", [
  { id: "int-history", label: "Delivery history", href: "/integrations/deliveries?review=open", patch: { heldReview: 2 } },
  { id: "int-history-partial", label: "Partial history", href: "/integrations/deliveries?review=partial", patch: { heldReview: 1 } },
  { id: "int-history-reviewed", label: "Reviewed history", href: "/integrations/deliveries?review=reviewed", patch: { heldReview: 0 } },
  { id: "int-history-recovered", label: "Recovered history", href: "/integrations/deliveries?recovered=1", patch: { heldReview: 2 } },
  { id: "int-history-completed", label: "Completed history", href: "/integrations/deliveries?review=completed&recovered=1", patch: { heldReview: 0 } },
]);

function integrationDeliveryDetailGroups(pathname: string): UiStateGroup[] {
  if (pathname.endsWith("/d1")) {
    return [group("delivery-review", "Held records", [
      { id: "int-delivery-review", label: "Payroll API delivery", href: "/integrations/deliveries/d1?held=2", patch: { heldReview: 2 } },
      { id: "int-delivery-held", label: "Held record", href: "/integrations/deliveries/d1?held=1", patch: { heldReview: 1 } },
      { id: "int-delivery-reviewed", label: "Reviewed delivery", href: "/integrations/deliveries/d1?reviewed=1", patch: { heldReview: 0 } },
    ])];
  }
  if (pathname.endsWith("/d2")) return [group("delivery-file", "Spreadsheet delivery", [{ id: "int-delivery-file", label: "Spreadsheet delivery", href: "/integrations/deliveries/d2" }])];
  if (pathname.endsWith("/d3")) return [group("delivery-failed", "Failed delivery", [{ id: "int-delivery-failed", label: "Failed delivery", href: "/integrations/deliveries/d3" }])];
  if (pathname.endsWith("/d4")) return [group("delivery-recovered", "Recovered delivery", [{ id: "int-delivery-recovered", label: "Delivery recovered", href: "/integrations/deliveries/d4" }])];
  return [group("delivery-detail", "Delivery details", [{ id: "int-delivery-current", label: "Delivery details", href: pathname }])];
}

const integrationDeliveryRetryGroups: UiStateGroup[] = [
  group("delivery-retry", "Retry delivery", [
    { id: "int-delivery-retry", label: "Retry delivery", href: "/integrations/deliveries/d3/retry" },
    { id: "int-delivery-retry-token", label: "Retry token", href: "/integrations/deliveries/d3/retry?token=1" },
    { id: "int-delivery-retry-error", label: "Rejected token", href: "/integrations/deliveries/d3/retry?error=1" },
  ]),
];

function integrationDeliveryRetryGroupsFor(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("error") === "1") return [group("delivery-retry", "Retry delivery", [integrationDeliveryRetryGroups[0].items[2]])];
  if (params.get("token") === "1") return [group("delivery-retry", "Retry delivery", [integrationDeliveryRetryGroups[0].items[1]])];
  return integrationDeliveryRetryGroups;
}

const salarySetupGroups: UiStateGroup[] = [
  group("salary-setup", "Salary source", [{ id: "salary-source", label: "Salary source", href: "/integrations/salary-payments" }]),
];

const settingsPaymentGroups: UiStateGroup[] = [
  group("payment-settings", "Payment settings", [
    { id: "payments-organisation", label: "Organisation pays", href: "/settings/payroll/payments?payer=organisation", patch: { salaryPayer: "organisation", salaryEnabled: false } },
    { id: "payments-setup", label: "Salary setup", href: "/settings/payroll/payments?setup=1", patch: { salaryPayer: "wageet", salaryEnabled: false, salarySource: "api" } },
    { id: "payments-conflict", label: "Salary payments still on", href: "/settings/payroll/payments?conflict=1", patch: { salaryPayer: "wageet", salaryEnabled: false, salarySource: "api" } },
    { id: "payments-enabled", label: "Wageet enabled", href: "/settings/payroll/payments?enabled=1", patch: { salaryPayer: "wageet", salaryEnabled: true, salarySource: "api", salaryFinal: false } },
  ]),
];

const roleTabs: UiStateGroup = group("roles-tabs", "Workspace roles", [
  { id: "roles-overview", label: "Roles", href: "/roles", patch: { rolesTeam: "default", approver: "Shai Hulud" } },
  { id: "roles-exported", label: "Export prepared", href: "/roles?exported=1", patch: { rolesTeam: "default" } },
  { id: "roles-bola", label: "Bola assigned", href: "/roles?approver=bola", patch: { approver: "Bola Adebayo", rolesTeam: "default" } },
]);

const roleTeam: UiStateGroup = group("roles-team", "Team members", [
  { id: "roles-team", label: "Team members", href: "/roles?tab=team", patch: { rolesTeam: "default", approver: "Shai Hulud" } },
  { id: "roles-first-team", label: "First team", href: "/roles?tab=team&team=first", patch: { rolesTeam: "first", approver: "Shai Hulud" } },
  { id: "roles-pending", label: "Pending invitation", href: "/roles?tab=team&pending=1", patch: { rolesTeam: "pending" } },
]);

const rolePermissions: UiStateGroup = group("roles-permissions", "Permissions", [
  { id: "roles-permissions", label: "Permissions", href: "/roles?tab=permissions", patch: { rolesTeam: "default" } },
]);

const roleExport: UiStateGroup = group("roles-export", "Export", [
  { id: "roles-export-csv", label: "Export roles", href: "/roles?export=1" },
  { id: "roles-export-excel", label: "Roles Excel", href: "/roles?export=1&format=excel" },
]);

const roleTeamExport: UiStateGroup = group("roles-export-team", "Export", [
  { id: "roles-export-team", label: "Team export", href: "/roles?tab=team&export=1&data=team" },
]);

const roleInvite: UiStateGroup = group("roles-invite", "Invite member", [
  { id: "roles-invite", label: "Invite member", href: "/roles?tab=team&invite=1" },
  { id: "roles-invite-roles", label: "Role options", href: "/roles?tab=team&invite=1&roles=1" },
  { id: "roles-invite-payroll", label: "Payroll manager invite", href: "/roles?tab=team&invite=1&role=payroll" },
  { id: "roles-invite-required", label: "Invite validation", href: "/roles?tab=team&invite=1&error=required" },
  { id: "roles-invite-duplicate", label: "Duplicate invite", href: "/roles?tab=team&invite=1&error=duplicate" },
]);

const roleMember: UiStateGroup = group("roles-member", "Member access", [
  { id: "roles-manage-ngozi", label: "Manage Ngozi", href: "/roles?tab=team&manage=ngozi", patch: { rolesTeam: "default" } },
  { id: "roles-manage-mariam", label: "Manage Mariam", href: "/roles?tab=team&manage=mariam", patch: { rolesTeam: "default" } },
  { id: "roles-manage-kelechi", label: "Manage invitation", href: "/roles?tab=team&manage=kelechi", patch: { rolesTeam: "pending" } },
  { id: "roles-remove", label: "Remove access", href: "/roles?tab=team&remove=ngozi", patch: { rolesTeam: "default" } },
  { id: "roles-resent", label: "Invite resent", href: "/roles?tab=team&resent=1", patch: { rolesTeam: "pending" } },
  { id: "roles-cancelled", label: "Invitation cancelled", href: "/roles?tab=team&cancelled=1", patch: { rolesTeam: "pending" } },
]);

const roleApprover: UiStateGroup = group("roles-approver", "Payroll approval", [
  { id: "roles-approver", label: "Change approver", href: "/roles?approver=1", patch: { approver: "Shai Hulud" } },
  { id: "roles-assign-bola", label: "Assign Bola", href: "/roles?approver=1&confirm=bola", patch: { approver: "Shai Hulud" } },
  { id: "roles-assign-shai", label: "Assign Shai", href: "/roles?approver=1&confirm=shai", patch: { approver: "Bola Adebayo" } },
]);

function roleOverviewGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("invite") === "1") return [roleInvite];
  if (params.get("manage") || params.get("remove") || params.get("resent") === "1" || params.get("cancelled") === "1") return [roleMember];
  if (params.get("approver") === "1") return [roleApprover];
  if (params.get("export") === "1") return [params.get("data") === "team" || params.get("tab") === "team" ? roleTeamExport : roleExport];
  if (params.get("tab") === "team") return [roleTeam, roleInvite, roleMember, roleTeamExport];
  if (params.get("tab") === "permissions") return [rolePermissions];
  return [roleTabs, roleExport, roleApprover];
}

const roleCreateForm: UiStateGroup = group("create-role", "Create role", [
  { id: "role-create", label: "Create role", href: "/roles/new" },
]);

const roleCreateSets: UiStateGroup = group("create-role-sets", "Permission sets", [
  { id: "role-create-sets", label: "Permission sets", href: "/roles/new?sets=1" },
]);

const roleCreateValidation: UiStateGroup = group("create-role-validation", "Validation", [
  { id: "role-create-error", label: "Role validation", href: "/roles/new?error=1" },
  { id: "role-create-duplicate", label: "Duplicate name", href: "/roles/new?duplicate=1" },
]);

function roleCreateGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("sets") === "1") return [roleCreateSets];
  if (params.get("error") === "1" || params.get("duplicate") === "1") return [roleCreateValidation];
  return [roleCreateForm, roleCreateSets, roleCreateValidation];
}

const roleSetCreateGroups: UiStateGroup[] = [
  group("create-set", "Permission set", [
    { id: "set-create", label: "Create permission set", href: "/roles/permissions/new" },
  ]),
  group("create-set-validation", "Validation", [
    { id: "set-create-error", label: "Set validation", href: "/roles/permissions/new?error=1" },
  ]),
];

function roleSetCreateGroupsFor(search: string): UiStateGroup[] {
  return paramsOf(search).get("error") === "1" ? [roleSetCreateGroups[1]] : roleSetCreateGroups;
}

const roleSetEditGroups: UiStateGroup[] = [
  group("edit-set", "Permission set", [
    { id: "set-edit", label: "Payroll reporting", href: "/roles/permissions/reporting" },
    { id: "set-edit-funding", label: "Funding operations", href: "/roles/permissions/reporting?demo=funding" },
  ]),
];

function roleEditGroups(pathname: string, search: string): UiStateGroup[] {
  const form = group("edit-role", "Edit permissions", [{ id: "role-edit", label: "Edit permissions", href: pathname }]);
  const sets = group("edit-role-sets", "Permission sets", [{ id: "role-edit-sets", label: "Permission sets", href: `${pathname}?sets=1` }]);
  const validation = group("edit-role-validation", "Validation", [{ id: "role-edit-error", label: "Role validation", href: `${pathname}?error=1` }]);
  const params = paramsOf(search);
  if (params.get("sets") === "1") return [sets];
  if (params.get("error") === "1") return [validation];
  return [form, sets, validation];
}

function roleDetailGroups(pathname: string, search: string): UiStateGroup[] {
  if (pathname === "/roles/owner") {
    return [group("role-detail", "Role details", [{ id: "role-owner", label: "Workspace owner", href: "/roles/owner" }])];
  }
  const manage = pathname.endsWith("/payroll") ? "mariam" : pathname.endsWith("/accountant") ? "kelechi" : "ngozi";
  const members = group("role-detail", "Role members", [
    { id: "role-detail", label: "Role members", href: pathname },
    { id: "role-empty", label: "No members", href: `${pathname}?empty=1` },
  ]);
  const invite = group("role-invite", "Invite member", [{ id: "role-invite", label: "Invite member", href: `${pathname}?invite=1` }]);
  const manageMember = group("role-manage", "Manage member", [{ id: "role-manage", label: "Manage member", href: `${pathname}?manage=${manage}` }]);
  const remove = group("role-delete", "Delete role", [{ id: "role-delete", label: "Delete role", href: `${pathname}?delete=1` }]);
  const params = paramsOf(search);
  if (params.get("invite") === "1") return [invite];
  if (params.get("manage")) return [manageMember];
  if (params.get("delete") === "1") return [remove];
  if (params.get("empty") === "1") return [members];
  return [members, invite, manageMember, remove];
}

const dashboardOverview: UiStateGroup = group("dash-overview", "Dashboard overview", [
  { id: "dash-default", label: "November payroll", href: "/dashboard" },
  { id: "dash-finance", label: "Finance dashboard", href: "/dashboard?panel=reconciliation" },
  { id: "dash-people", label: "People dashboard", href: "/dashboard?view=people" },
  { id: "dash-setup", label: "New workspace", href: "/dashboard?setup=1" },
]);

const dashboardCycle: UiStateGroup = group("dash-cycle", "Payroll cycle", [
  { id: "dash-cycle-open", label: "November payroll", href: "/dashboard" },
  { id: "dash-pending-deposit", label: "Pending deposit", href: "/dashboard?deposit=pending" },
  { id: "dash-frozen", label: "Frozen payroll", href: "/dashboard?cycle=frozen" },
  { id: "dash-next", label: "Next cycle", href: "/dashboard?cycle=december" },
  { id: "dash-reconciliation", label: "Reconciliation", href: "/dashboard?panel=reconciliation" },
]);

const dashboardActivity: UiStateGroup = group("dash-activity", "Recent activity", [
  { id: "dash-activity-all", label: "All activity", href: "/dashboard" },
  { id: "dash-topups", label: "Top-ups", href: "/dashboard?filter=Top-up" },
  { id: "dash-withdrawals", label: "Withdrawals", href: "/dashboard?filter=Withdrawal" },
  { id: "dash-october", label: "October 2026", href: "/dashboard?month=October" },
  { id: "dash-september", label: "Empty activity", href: "/dashboard?month=September" },
  { id: "dash-cycle-options", label: "Cycle options", href: "/dashboard?menu=1" },
]);

const dashboardChart: UiStateGroup = group("dash-chart", "Withdrawal requests", [
  { id: "dash-chart", label: "Chart", href: "/dashboard" },
  { id: "dash-chart-tooltip", label: "6 Nov breakdown", href: "/dashboard?chart=6 Nov" },
]);

const dashboardAttention: UiStateGroup = group("dash-attention", "Needs attention", [
  { id: "dash-attention-open", label: "Open issues", href: "/dashboard" },
  { id: "dash-attention-clear", label: "Clear queue", href: "/dashboard?attention=clear" },
]);

const dashboardMenus: UiStateGroup = group("dash-menus", "Menus", [
  { id: "dash-profile", label: "Profile menu", href: "/dashboard?menu=profile" },
]);

function dashboardGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("setup") === "1") return [group("dash-setup-only", "Workspace setup", [{ id: "dash-setup", label: "New workspace", href: "/dashboard?setup=1" }, { id: "dash-default", label: "November payroll", href: "/dashboard" }])];
  if (params.get("view") === "people") return [group("dash-people-only", "People dashboard", [{ id: "dash-people", label: "People dashboard", href: "/dashboard?view=people" }, { id: "dash-default", label: "November payroll", href: "/dashboard" }])];
  if (params.get("panel") === "reconciliation") return [dashboardCycle];
  if (params.get("deposit") === "pending" || params.get("cycle") === "frozen" || params.get("cycle") === "december") return [dashboardCycle];
  if (params.get("month") || params.get("filter") || params.get("menu") === "1") return [dashboardActivity];
  if (params.get("chart")) return [dashboardChart];
  if (params.get("attention") === "clear") return [dashboardAttention];
  if (params.get("menu") === "profile") return [dashboardMenus];
  return [dashboardOverview, dashboardCycle, dashboardActivity, dashboardChart, dashboardAttention, dashboardMenus];
}

const addFundsPrepare: UiStateGroup = group("add-funds-prepare", "Prepare funding", [
  { id: "add-funds-idle", label: "Add funds", href: "/dashboard/add-funds", patch: { fundingPhase: "idle", fundingAmount: 0 } },
]);

const addFundsTransfer: UiStateGroup = group("add-funds-transfer", "Transfer account", [
  { id: "add-funds-transfer", label: "Transfer details", href: "/dashboard/add-funds?step=transfer", patch: { fundingPhase: "transfer", fundingAmount: 50000 } },
  { id: "add-funds-expired", label: "Expired account", href: "/dashboard/add-funds?step=expired", patch: { fundingPhase: "expired", fundingAmount: 50000 } },
  { id: "add-funds-pending", label: "Transfer pending", href: "/dashboard/add-funds?step=pending", patch: { fundingPhase: "confirming", fundingAmount: 50000 } },
]);

function addFundsGroups(search: string, portal?: UiPortalSnapshot): UiStateGroup[] {
  const step = paramsOf(search).get("step");
  if (step === "transfer" || step === "expired" || step === "pending" || portal?.fundingPhase === "transfer" || portal?.fundingPhase === "expired" || portal?.fundingPhase === "confirming") {
    return [addFundsTransfer];
  }
  return [addFundsPrepare, addFundsTransfer];
}

const notificationCentre: UiStateGroup = group("notices", "Notification centre", [
  { id: "notices-default", label: "Workplace alerts", href: "/dashboard/notifications" },
  { id: "notices-read", label: "Mark all as read", href: "/dashboard/notifications?read=1" },
  { id: "notices-draft", label: "Write an update", href: "/dashboard/notifications?draft=1" },
  { id: "notices-empty", label: "Empty notifications", href: "/dashboard/notifications?empty=1" },
]);

function notificationGroups(search: string): UiStateGroup[] {
  const params = paramsOf(search);
  if (params.get("empty") === "1") return [group("notices-empty-only", "Notification centre", [{ id: "notices-empty", label: "Empty notifications", href: "/dashboard/notifications?empty=1" }, { id: "notices-default", label: "Workplace alerts", href: "/dashboard/notifications" }])];
  if (params.get("draft") === "1") return [group("notices-draft-only", "Employee updates", [{ id: "notices-draft", label: "Write an update", href: "/dashboard/notifications?draft=1" }, { id: "notices-default", label: "Workplace alerts", href: "/dashboard/notifications" }])];
  return [notificationCentre];
}

export function pageStatesFor(pathname: string, search = "", portal?: UiPortalSnapshot): UiPageStates | null {
  if (pathname.startsWith("/dashboard/payroll-close")) return { id: "payroll-close", label: "Payroll close", groups: payrollCloseGroups(search, portal) };
  if (pathname.startsWith("/dashboard/add-funds")) return { id: "add-funds", label: "Add funds", groups: addFundsGroups(search, portal) };
  if (pathname.startsWith("/dashboard/notifications")) return { id: "notifications", label: "Notifications", groups: notificationGroups(search) };
  if (pathname === "/dashboard") return { id: "dashboard", label: "Dashboard", groups: dashboardGroups(search) };
  if (pathname.startsWith("/integrations/payroll-deductions")) return { id: "deductions", label: "Payroll deductions", groups: deductionsGroups(search, portal) };
  if (pathname.startsWith("/integrations/salary-payments")) return { id: "salary-setup", label: "Salary payments", groups: salarySetupGroups };
  if (pathname.startsWith("/integrations/api/keys")) return { id: "integration-keys", label: "API keys", groups: integrationKeyGroupsFor(search) };
  if (pathname.startsWith("/integrations/api/webhook")) return { id: "integration-webhook", label: "Webhook", groups: [group("integration-webhook", "Webhook", [{ id: "int-webhook", label: "Configure webhook", href: "/integrations/api/webhook" }])] };
  if (pathname.startsWith("/integrations/api/disconnect")) return { id: "integration-api-disconnect", label: "Disconnect payroll API", groups: [group("api-disconnect", "Disconnect", [{ id: "int-api-disconnect", label: "Disconnect payroll API", href: "/integrations/api/disconnect", patch: { integrationApi: "Connected" } }])] };
  if (pathname.startsWith("/integrations/api/configure")) return { id: "integration-api-configure", label: "Configure payroll API", groups: integrationApiConfigureGroups(search) };
  if (pathname.startsWith("/integrations/api")) return { id: "integration-api", label: "Payroll API", groups: [group("integration-api", "Payroll API", [{ id: "int-api", label: "Connected", href: "/integrations/api", patch: { integrationApi: "Connected" } }])] };
  if (pathname.startsWith("/integrations/sftp/disconnect")) return { id: "integration-sftp-disconnect", label: "Disconnect secure file transfer", groups: [group("sftp-disconnect", "Disconnect", [{ id: "int-sftp-disconnect", label: "Disconnect secure file transfer", href: "/integrations/sftp/disconnect", patch: { integrationSftp: "Connected" } }])] };
  if (pathname.startsWith("/integrations/sftp/configure")) return { id: "integration-sftp-configure", label: "Configure secure file transfer", groups: integrationSftpConfigureGroups(search) };
  if (pathname.startsWith("/integrations/sftp")) return { id: "integration-sftp", label: "Secure file transfer", groups: [group("integration-sftp", "Secure file transfer", [{ id: "int-sftp", label: "Connected", href: "/integrations/sftp", patch: { integrationSftp: "Connected" } }])] };
  if (pathname.includes("/retry")) return { id: "integration-delivery-retry", label: "Retry payroll delivery", groups: integrationDeliveryRetryGroupsFor(search) };
  if (pathname.startsWith("/integrations/deliveries/")) return { id: "integration-delivery-detail", label: "Delivery details", groups: integrationDeliveryDetailGroups(pathname) };
  if (pathname.startsWith("/integrations/deliveries")) return { id: "integration-deliveries", label: "Delivery history", groups: [integrationDeliveryHistory] };
  if (pathname.startsWith("/integrations/add")) return { id: "integration-add", label: "Add integration", groups: integrationAddGroups };
  if (pathname.startsWith("/integrations")) return { id: "integrations", label: "Integrations", groups: integrationGroups(search) };
  if (pathname.startsWith("/transactions/salaries")) return { id: "salary-payments", label: "Salary payments", groups: salaryGroups(search) };
  if (pathname === "/transactions") return { id: "withdrawals", label: "Employee withdrawals", groups: withdrawalGroups(search) };
  if (pathname.startsWith("/transactions/")) return { id: "withdrawal-detail", label: "Transaction details", groups: withdrawalDetailGroups(pathname, search) };
  if (pathname === "/payroll" || pathname.startsWith("/payroll/")) return { id: "payroll-runs", label: "Payroll runs", groups: payrollRunGroups(search, portal) };
  if (pathname.startsWith("/get-started/records/review")) return { id: "setup-records-review", label: "Review spreadsheet", groups: recordsReviewGroups(search) };
  if (pathname.startsWith("/get-started/records")) return { id: "setup-records", label: "Submit work records", groups: recordsSetupGroups(search) };
  if (pathname.startsWith("/get-started/funding")) return { id: "funding", label: "Funding", groups: fundingGroups(search, portal?.fundingPhase) };
  if (pathname.startsWith("/get-started/employees/results")) return { id: "setup-invite-results", label: "Invitation results", groups: [invitationResults] };
  if (pathname.startsWith("/get-started/employees")) return { id: "setup-employees", label: "Add employees", groups: employeeSetupGroups(search) };
  if (pathname.startsWith("/get-started/banks")) return { id: "setup-banks", label: "Complete bank details", groups: bankSetupGroups(search) };
  if (pathname.startsWith("/get-started/organisation")) return { id: "setup-organisation", label: "Organization details", groups: [organisationSetup] };
  if (pathname.startsWith("/get-started/payroll")) return { id: "setup-payroll", label: "Payroll cycle", groups: payrollSetupGroups(search) };
  if (pathname === "/get-started") return { id: "setup", label: "Get Started", groups: getStartedGroups(search, portal) };
  if (pathname === "/employees") return { id: "employees", label: "Employees", groups: employeeGroups(search) };
  if (pathname.startsWith("/employees/")) return { id: "employee-detail", label: "Employee details", groups: employeeDetailGroups(pathname, search) };
  if (pathname === "/work-records") return { id: "records-overview", label: "Work records", groups: recordOverviewGroups(search) };
  if (pathname.startsWith("/work-records/all") || pathname.startsWith("/work-records/r")) return { id: "records", label: "Work records", groups: recordGroups(search) };
  if (pathname.startsWith("/work-records/upload/review/correct")) return { id: "records-correct-row", label: "Correct row 3", groups: [group("correct-row", "Correct amount", [{ id: "correct-row", label: "Correct row 3", href: "/work-records/upload/review/correct" }])] };
  if (pathname.startsWith("/work-records/upload/review")) return { id: "upload-review", label: "Spreadsheet review", groups: reviewGroups(search) };
  if (pathname.startsWith("/work-records/upload") && !pathname.startsWith("/work-records/upload/")) return { id: "upload", label: "Upload work records", groups: uploadGroups };
  if (pathname.startsWith("/work-records/salary/assigned")) return { id: "records-assigned", label: "Employee already assigned", groups: [group("assigned", "Source overlap", [{ id: "assigned", label: "Employee already assigned", href: "/work-records/salary/assigned" }])] };
  if (pathname.startsWith("/work-records/salary") && !pathname.startsWith("/work-records/salary/setup")) return { id: "salary-accrual", label: "Salary accrual", groups: salaryAccrualGroups };
  if (pathname === "/work-records/sync") return { id: "payroll-sync", label: "Payroll sync", groups: syncGroups };
  if (pathname.startsWith("/work-records/manual") && !pathname.startsWith("/work-records/manual/setup")) return { id: "manual-uploads", label: "Manual uploads", groups: manualGroups };
  if (pathname.startsWith("/work-records/confirmed")) return { id: "confirmed-earnings", label: "Confirmed work records", groups: confirmedGroups(search) };
  if (pathname.startsWith("/work-records/sources")) return { id: "records-sources", label: "Earnings sources", groups: [group("sources", "Earnings sources", [{ id: "sources", label: "Earnings sources", href: "/work-records/sources" }])] };
  if (pathname.startsWith("/work-records/held")) return { id: "records-held", label: "Records needing attention", groups: [group("held", "Held records", [{ id: "held", label: "Held records", href: "/work-records/held" }, { id: "held-cleared", label: "Queue cleared", href: "/work-records/held?cleared=1" }])] };
  if (pathname.startsWith("/work-records/attention/leave")) return { id: "records-leave", label: "Review unpaid leave", groups: [group("leave", "Unpaid leave", [{ id: "leave", label: "Review unpaid leave", href: "/work-records/attention/leave" }])] };
  if (pathname.startsWith("/work-records/attention/match")) return { id: "records-match", label: "Match employee ID", groups: [group("match", "Match employee", [{ id: "match", label: "Match employee ID", href: "/work-records/attention/match" }])] };
  if (pathname.startsWith("/work-records/attention/conflict")) return { id: "records-conflict", label: "Compare work records", groups: [group("conflict", "Changed earnings", [{ id: "conflict", label: "Compare work records", href: "/work-records/attention/conflict" }])] };
  if (pathname.startsWith("/work-records/sync/history")) return { id: "records-history", label: "Delivery history", groups: [group("history", "Delivery history", [{ id: "history", label: "Delivery history", href: "/work-records/sync/history" }])] };
  if (pathname.startsWith("/work-records/sync/overdue")) return { id: "records-overdue", label: "Payroll delivery overdue", groups: [group("overdue", "Overdue delivery", [{ id: "overdue", label: "Payroll delivery overdue", href: "/work-records/sync/overdue" }])] };
  if (pathname.startsWith("/work-records/sync/reconnect")) return { id: "records-reconnect", label: "Reconnect payroll", groups: [group("reconnect", "Reconnect payroll", [{ id: "reconnect", label: "Reconnect payroll", href: "/work-records/sync/reconnect" }])] };
  if (pathname.startsWith("/work-records/sync/connect")) return { id: "records-connect", label: "Connect payroll", groups: [group("connect", "Connect payroll", [{ id: "connect", label: "Connect payroll", href: "/work-records/sync/connect" }])] };
  if (pathname.startsWith("/work-records/salary/setup")) return { id: "records-salary-setup", label: "Set up salary accrual", groups: [group("salary-setup", "Salary setup", [{ id: "salary-setup", label: "Calendar days", href: "/work-records/salary/setup" }, { id: "salary-setup-weekdays", label: "Scheduled weekdays", href: "/work-records/salary/setup?basis=weekdays" }])] };
  if (pathname.startsWith("/work-records/manual/setup")) return { id: "records-manual-setup", label: "Set up manual uploads", groups: [group("manual-setup", "Upload schedule", [{ id: "manual-setup", label: "Weekly schedule", href: "/work-records/manual/setup" }, { id: "manual-setup-adhoc", label: "As needed", href: "/work-records/manual/setup?frequency=adhoc" }])] };
  if (pathname.startsWith("/work-records/upload/past")) return { id: "records-past-upload", label: "Upload past-period records", groups: [group("past-upload", "Past-period upload", [{ id: "past-upload", label: "Upload past-period records", href: "/work-records/upload/past" }])] };
  if (pathname.startsWith("/work-records/upload/submission")) return { id: "records-submission", label: "Submission details", groups: [group("submission", "Submission details", [{ id: "submission-posted", label: "Posted submission", href: "/work-records/upload/submission" }, { id: "submission-operations", label: "Operations payroll", href: "/work-records/upload/submission?file=operations" }])] };
  if (pathname.startsWith("/access-policy/preview")) return { id: "policy-preview", label: "Employee impact preview", groups: policyPreviewGroups(search) };
  if (pathname.startsWith("/access-policy/edit")) return { id: "policy-edit", label: "Configure access policy", groups: policyEditGroups(search) };
  if (pathname.startsWith("/access-policy")) return { id: "policy", label: "Access policy", groups: policyOverviewGroups(search) };
  if (pathname.startsWith("/settings/audit/")) return { id: "settings-audit-event", label: "Audit event", groups: [group("audit-event", "Audit event", [{ id: "audit-event", label: "Audit event", href: pathname }])] };
  if (pathname.startsWith("/settings/audit")) return { id: "settings-audit", label: "Audit log", groups: settingsAuditGroups };
  if (pathname.startsWith("/settings/organisation/edit")) return { id: "settings-organisation-edit", label: "Edit organisation", groups: [group("organisation-edit", "Edit organisation", [{ id: "organisation-edit", label: "Edit organisation", href: "/settings/organisation/edit" }])] };
  if (pathname.startsWith("/settings/organisation")) return { id: "settings-organisation", label: "Organisation", groups: settingsOrganisationGroups };
  if (pathname.startsWith("/settings/notifications")) return { id: "settings-notifications", label: "Notifications", groups: settingsNotificationGroups };
  if (pathname.startsWith("/settings/payroll/payments")) return { id: "settings-payments", label: "Payment settings", groups: settingsPaymentGroups };
  if (pathname.startsWith("/settings/payroll/edit")) return { id: "settings-payroll-edit", label: "Edit schedule", groups: settingsPayrollEditGroups };
  if (pathname.startsWith("/settings/payroll")) return { id: "settings-payroll", label: "Payroll schedule", groups: settingsPayrollGroups(search) };
  if (pathname.startsWith("/settings")) return { id: "settings-profile", label: "Profile & security", groups: settingsProfileGroups(search) };
  if (pathname === "/roles") return { id: "roles", label: "Roles & permissions", groups: roleOverviewGroups(search) };
  if (pathname === "/roles/new") return { id: "roles-new", label: "Create role", groups: roleCreateGroups(search) };
  if (pathname.startsWith("/roles/permissions/new")) return { id: "roles-set-new", label: "Create permission set", groups: roleSetCreateGroupsFor(search) };
  if (pathname.startsWith("/roles/permissions/")) return { id: "roles-set-edit", label: "Edit permission set", groups: roleSetEditGroups };
  if (pathname.startsWith("/roles/") && pathname.endsWith("/edit")) return { id: "roles-edit", label: "Edit permissions", groups: roleEditGroups(pathname, search) };
  if (pathname.startsWith("/roles/")) return { id: "roles-detail", label: "Role details", groups: roleDetailGroups(pathname, search) };
  return null;
}

export function pageStateItems(page: UiPageStates | null) {
  return page?.groups.flatMap((group) => group.items) ?? [];
}

export function pageStateCount(page: UiPageStates | null) {
  return pageStateItems(page).length;
}

export function activeStateId(pathname: string, search: string, portal: UiPortalSnapshot) {
  const page = pageStatesFor(pathname, search, portal);
  const items = pageStateItems(page);
  if (!page || items.length === 0) return null;

  const params = new URLSearchParams(search);
  const href = search ? `${pathname}?${search}` : pathname;
  const exact = items.find((item) => item.href === href);
  if (exact && items.filter((item) => item.href === href).length === 1) return exact.id;

  if (page.id === "dashboard") {
    if (params.get("setup") === "1") return "dash-setup";
    if (params.get("view") === "people") return "dash-people";
    if (params.get("panel") === "reconciliation") return "dash-reconciliation";
    if (params.get("deposit") === "pending") return "dash-pending-deposit";
    if (params.get("cycle") === "frozen") return "dash-frozen";
    if (params.get("cycle") === "december") return "dash-next";
    if (params.get("month") === "September") return "dash-september";
    if (params.get("month") === "October") return "dash-october";
    if (params.get("filter") === "Top-up") return "dash-topups";
    if (params.get("filter") === "Withdrawal") return "dash-withdrawals";
    if (params.get("menu") === "1") return "dash-cycle-options";
    if (params.get("menu") === "profile") return "dash-profile";
    if (params.get("chart")) return "dash-chart-tooltip";
    if (params.get("attention") === "clear") return "dash-attention-clear";
    return "dash-default";
  }
  if (page.id === "add-funds") {
    if (params.get("step") === "expired" || portal.fundingPhase === "expired") return "add-funds-expired";
    if (params.get("step") === "pending" || portal.fundingPhase === "confirming") return "add-funds-pending";
    if (params.get("step") === "transfer" || portal.fundingPhase === "transfer") return "add-funds-transfer";
    return "add-funds-idle";
  }
  if (page.id === "notifications") {
    if (params.get("empty") === "1") return "notices-empty";
    if (params.get("draft") === "1") return "notices-draft";
    if (params.get("read") === "1") return "notices-read";
    return "notices-default";
  }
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
    if (params.get("accounts") === "1") return "funding-accounts";
    if (portal.fundingPhase === "transfer") return "funding-transfer";
    if (portal.fundingPhase === "expired") return "funding-expired";
    if (portal.fundingPhase === "confirming") return "funding-confirming";
    return "funding-idle";
  }
  if (page.id === "setup") {
    if (params.get("salary") === "skipped" || portal.salarySkipped) return "setup-salary-skipped";
    if (params.get("salary") === "file") return "setup-salary-file";
    if (params.get("salary") === "form") return "setup-salary-api";
    if (params.get("salary") === "resume") return "setup-salary-progress";
    if (portal.salaryEnabled && params.get("section") === "earnings") return "setup-salary-enabled";
    if (params.get("section") === "earnings") return portal.recordsSubmitted && portal.fundingPhase === "done" ? "setup-funded" : portal.recordsSubmitted ? "setup-records" : "setup-section-earnings";
    if (params.get("section") === "employees") return portal.banksReady ? "setup-banks" : portal.employeesAdded ? "setup-employees" : "setup-section-employees";
    if (portal.policySaved && portal.payrollSaved && portal.orgSaved) return "setup-org-done";
    if (portal.payrollSaved && portal.orgSaved) return "setup-payroll";
    if (portal.orgSaved) return "setup-org";
    return "setup-empty";
  }
  if (page.id === "setup-organisation") {
    if (params.get("logo") === "error") return "org-logo-error";
    if (params.get("error") === "1") return "org-errors";
    return "org-details";
  }
  if (page.id === "setup-payroll") {
    if (params.get("discard") === "1") return "payroll-discard";
    if (params.get("exception") === "1" && params.get("frequency") === "Weekly") return "payroll-exception-weekly";
    if (params.get("exception") === "1" && params.get("frequency") === "Daily") return "payroll-exception-daily";
    if (params.get("exception") === "1") return "payroll-exception-monthly";
    if (params.get("menu") === "1") return "payroll-frequency";
    if (params.get("frequency") === "Weekly") return "payroll-weekly";
    if (params.get("frequency") === "Daily") return "payroll-daily";
    return "payroll-monthly";
  }
  if (page.id === "setup-employees") {
    if (params.get("mode") === "sheet" && params.get("file") === "error") return "invite-sheet-error";
    if (params.get("mode") === "sheet") return "invite-sheet";
    if (params.get("bank") === "1") return "invite-bank-menu";
    if (params.get("error") === "1") return "invite-error";
    if (params.get("rows") === "3") return "invite-ready";
    return "invite-individual";
  }
  if (page.id === "setup-invite-results") {
    if (params.get("demo") === "complete") return "invite-results-complete";
    if (params.get("demo") === "correct") return "invite-results-correct";
    if (params.get("demo") === "corrected") return "invite-results-corrected";
    return "invite-results-partial";
  }
  if (page.id === "setup-banks") {
    if (params.get("review") === "1") return "bank-review";
    if (params.get("invalid") === "1") return "bank-invalid";
    if (params.get("entered") === "1") return "bank-entered";
    if (params.get("menu") === "1") return "bank-options";
    if (params.get("modal") === "1") return "bank-modal";
    if (portal.banksReady) return "bank-ready";
    if (portal.setupBanks?.some((row) => row.bankStatus === "Verification pending")) return "bank-pending";
    return "bank-table";
  }
  if (page.id === "setup-records") return params.get("error") === "1" ? "records-file-error" : "records-upload";
  if (page.id === "setup-records-review") {
    if (params.get("fix") === "1") return "records-fix";
    if (params.get("ready") === "1") return "records-ready";
    if (params.get("status") === "1") return "records-status";
    return "records-review";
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
  if (page.id === "settings-organisation") return "organisation-default";
  if (page.id === "settings-organisation-edit") return "organisation-edit";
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
  if (page.id === "settings-audit-event") return "audit-event";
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
  if (page.id === "integration-api") return "int-api";
  if (page.id === "integration-api-disconnect") return "int-api-disconnect";
  if (page.id === "integration-api-configure") {
    if (params.get("error") === "1") return "int-api-error";
    if (params.get("token") === "1" && params.get("expired") === "1") return "int-api-replace";
    if (params.get("token") === "1") return "int-api-token";
    if (params.get("expired") === "1") return "int-api-expired";
    if (params.get("schedule") === "1") return "int-api-schedule";
    return "int-api-configure";
  }
  if (page.id === "integration-sftp") return "int-sftp";
  if (page.id === "integration-sftp-disconnect") return "int-sftp-disconnect";
  if (page.id === "integration-sftp-configure") {
    if (params.get("error") === "1") return "int-sftp-error";
    if (params.get("token") === "1" && params.get("rejected") === "1") return "int-sftp-replace";
    if (params.get("token") === "1") return "int-sftp-token";
    if (params.get("rejected") === "1") return "int-sftp-rejected";
    if (params.get("schedule") === "1") return "int-sftp-schedule";
    return "int-sftp-configure";
  }
  if (page.id === "integration-keys") {
    if (params.get("rotate") === "1") return "int-rotate";
    return "int-keys";
  }
  if (page.id === "integration-webhook") return "int-webhook";
  if (page.id === "integration-deliveries") {
    if (params.get("review") === "completed") return "int-history-completed";
    if (params.get("review") === "reviewed") return "int-history-reviewed";
    if (params.get("review") === "partial") return "int-history-partial";
    if (params.get("recovered") === "1") return "int-history-recovered";
    return "int-history";
  }
  if (page.id === "integration-delivery-detail") {
    if (pathname.endsWith("/d1") && params.get("reviewed") === "1") return "int-delivery-reviewed";
    if (pathname.endsWith("/d1") && params.get("held") === "1") return "int-delivery-held";
    if (pathname.endsWith("/d1")) return "int-delivery-review";
    if (pathname.endsWith("/d2")) return "int-delivery-file";
    if (pathname.endsWith("/d3")) return "int-delivery-failed";
    if (pathname.endsWith("/d4")) return "int-delivery-recovered";
    return items[0]?.id ?? null;
  }
  if (page.id === "integration-delivery-retry") {
    if (params.get("error") === "1") return "int-delivery-retry-error";
    if (params.get("token") === "1") return "int-delivery-retry-token";
    return "int-delivery-retry";
  }
  if (page.id === "policy") {
    if (params.get("cancel") === "1" && params.get("first") === "1") return "policy-cancel-first";
    if (params.get("cancel") === "1" && params.get("view") === "scheduled") return "policy-cancel";
    if (params.get("view") === "empty") return "policy-empty";
    if (params.get("first") === "1") return "policy-first";
    if (params.get("view") === "scheduled") return "policy-scheduled";
    return "policy-current";
  }
  if (page.id === "policy-edit") {
    if (params.get("discard") === "1" && params.get("saveError") === "1" && params.get("schedule") === "1") return "policy-edit-discard-retry-scheduled";
    if (params.get("discard") === "1" && params.get("saveError") === "1") return "policy-edit-discard-retry";
    if (params.get("discard") === "1" && params.get("from") === "setup") return "policy-edit-discard-setup";
    if (params.get("discard") === "1" && params.get("create") === "1") return "policy-edit-discard-create";
    if (params.get("discard") === "1" && params.get("schedule") === "1") return "policy-edit-discard-scheduled";
    if (params.get("discard") === "1") return "policy-edit-discard";
    if (params.get("saveError") === "1" && params.get("schedule") === "1") return "policy-edit-save-error-scheduled";
    if (params.get("saveError") === "1") return "policy-edit-save-error";
    if (params.get("error") === "all") return "policy-edit-errors";
    if (params.get("error") === "percentage") return "policy-edit-percentage";
    if (params.get("error") === "transaction") return "policy-edit-transaction";
    if (params.get("error") === "daily") return "policy-edit-daily";
    if (params.get("error") === "cycle") return "policy-edit-cycle";
    if (params.get("error") === "minimum") return "policy-edit-minimum";
    if (params.get("error") === "requests") return "policy-edit-requests";
    if (params.get("from") === "setup") return "policy-edit-setup";
    if (params.get("create") === "1") return "policy-edit-create";
    if (params.get("schedule") === "1") return "policy-edit-scheduled";
    return "policy-edit-current";
  }
  if (page.id === "policy-preview") {
    if (params.get("menu") === "1") return "policy-preview-menu";
    if (params.get("scenario") === "personal") return "policy-preview-personal";
    if (params.get("scenario") === "pending") return "policy-preview-pending";
    if (params.get("scenario") === "missing") return "policy-preview-missing";
    if (params.get("scenario") === "cutoff") return "policy-preview-cutoff";
    if (params.get("scenario") === "count") return "policy-preview-count";
    if (params.get("scenario") === "daily") return "policy-preview-daily";
    if (params.get("scenario") === "hired") return "policy-preview-hired";
    return "policy-preview-full";
  }
  if (page.id === "roles") {
    if (params.get("confirm") === "shai") return "roles-assign-shai";
    if (params.get("confirm") === "bola") return "roles-assign-bola";
    if (params.get("approver") === "1") return "roles-approver";
    if (params.get("approver") === "bola" || portal.approver === "Bola Adebayo") return "roles-bola";
    if (params.get("remove")) return "roles-remove";
    if (params.get("manage") === "kelechi") return "roles-manage-kelechi";
    if (params.get("manage") === "mariam") return "roles-manage-mariam";
    if (params.get("manage") === "ngozi") return "roles-manage-ngozi";
    if (params.get("error") === "duplicate") return "roles-invite-duplicate";
    if (params.get("error") === "required") return "roles-invite-required";
    if (params.get("invite") === "1" && params.get("roles") === "1") return "roles-invite-roles";
    if (params.get("invite") === "1" && params.get("role") === "payroll") return "roles-invite-payroll";
    if (params.get("invite") === "1") return "roles-invite";
    if (params.get("export") === "1" && params.get("data") === "team") return "roles-export-team";
    if (params.get("export") === "1" && params.get("format") === "excel") return "roles-export-excel";
    if (params.get("export") === "1") return "roles-export-csv";
    if (params.get("exported") === "1") return "roles-exported";
    if (params.get("cancelled") === "1") return "roles-cancelled";
    if (params.get("resent") === "1") return "roles-resent";
    if (params.get("pending") === "1") return "roles-pending";
    if (params.get("team") === "first") return "roles-first-team";
    if (params.get("tab") === "permissions") return "roles-permissions";
    if (params.get("tab") === "team") return "roles-team";
    return "roles-overview";
  }
  if (page.id === "roles-new") {
    if (params.get("duplicate") === "1") return "role-create-duplicate";
    if (params.get("error") === "1") return "role-create-error";
    if (params.get("sets") === "1") return "role-create-sets";
    return "role-create";
  }
  if (page.id === "roles-set-new") {
    if (params.get("error") === "1") return "set-create-error";
    return "set-create";
  }
  if (page.id === "roles-set-edit") {
    if (params.get("demo") === "funding") return "set-edit-funding";
    return "set-edit";
  }
  if (page.id === "roles-edit") {
    if (params.get("error") === "1") return "role-edit-error";
    if (params.get("sets") === "1") return "role-edit-sets";
    return "role-edit";
  }
  if (page.id === "roles-detail") {
    if (pathname === "/roles/owner") return "role-owner";
    if (params.get("delete") === "1") return "role-delete";
    if (params.get("invite") === "1") return "role-invite";
    if (params.get("manage")) return "role-manage";
    if (params.get("empty") === "1") return "role-empty";
    return "role-detail";
  }
  if (page.id === "settings-payments") {
    if (params.get("enabled") === "1") return "payments-enabled";
    if (params.get("conflict") === "1") return "payments-conflict";
    if (params.get("setup") === "1") return "payments-setup";
    return "payments-organisation";
  }
  return exact?.id ?? items[0]?.id ?? null;
}

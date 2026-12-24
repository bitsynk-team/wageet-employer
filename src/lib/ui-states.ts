import type { FundingPhase } from "@/lib/types";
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
      { id: "salaries-paid", label: "Paid", href: "/transactions/salaries?state=paid", patch: wageetClose("paid") },
    ],
  },
  {
    id: "salaries-history",
    label: "Payment history",
    items: [
      { id: "salaries-october", label: "October history", href: "/transactions/salaries?cycle=October", patch: wageetClose("paid") },
      { id: "salaries-september", label: "September history", href: "/transactions/salaries?cycle=September", patch: wageetClose("paid") },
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
    ],
  },
];

const recordGroups: UiStateGroup[] = [
  {
    id: "records-directory",
    label: "Work records",
    items: [
      { id: "records-all", label: "All records", href: "/work-records/all" },
      { id: "records-submissions", label: "Submissions", href: "/work-records/all?view=submissions" },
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
      { id: "review-past", label: "Past period", href: "/work-records/upload/review?period=past" },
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
      ],
    },
  ];
}

export function pageStatesFor(pathname: string): UiPageStates | null {
  if (pathname.startsWith("/dashboard/payroll-close")) return { id: "payroll-close", label: "Payroll close", groups: payrollCloseGroups };
  if (pathname.startsWith("/integrations/payroll-deductions")) return { id: "deductions", label: "Payroll deductions", groups: deductionsGroups };
  if (pathname.startsWith("/transactions/salaries")) return { id: "salary-payments", label: "Salary payments", groups: salaryGroups };
  if (pathname === "/payroll" || pathname.startsWith("/payroll/")) return { id: "payroll-runs", label: "Payroll runs", groups: payrollRunGroups };
  if (pathname.startsWith("/get-started/funding")) return { id: "funding", label: "Funding", groups: fundingGroups };
  if (pathname === "/employees") return { id: "employees", label: "Employees", groups: employeeGroups };
  if (pathname.startsWith("/employees/")) return { id: "employee-detail", label: "Employee details", groups: employeeDetailGroups(pathname) };
  if (pathname.startsWith("/work-records/all")) return { id: "records", label: "Work records", groups: recordGroups };
  if (pathname.startsWith("/work-records/upload/review")) return { id: "upload-review", label: "Spreadsheet review", groups: reviewGroups };
  if (pathname === "/access-policy") return { id: "policy", label: "Access policy", groups: policyGroups };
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
  if (page.id === "salary-payments") {
    if (params.get("cycle") === "October") return "salaries-october";
    if (params.get("cycle") === "September") return "salaries-september";
    const match = items.find((item) => item.patch?.payrollPhase === portal.payrollPhase && !item.href.includes("cycle="));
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
  return exact?.id ?? items[0]?.id ?? null;
}

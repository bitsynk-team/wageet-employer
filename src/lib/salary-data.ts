export type SalaryPerson = {
  name: string;
  wageetId: string;
  payrollId: string;
  bank: string;
  takeHome: number;
  withdrawn: number;
  pay: number;
  withdrawals: string;
  reference: string;
};

export const salaryPeople: SalaryPerson[] = [
  { name: "Ada Okafor", wageetId: "ACM-0018", payrollId: "EMP-0042", bank: "Access Bank  •• 4218", takeHome: 120000, withdrawn: 60000, pay: 60000, withdrawals: "2 settled", reference: "WGT-SAL-3418" },
  { name: "Tunde Adeyemi", wageetId: "ACM-0061", payrollId: "EMP-0108", bank: "GTBank  •• 7392", takeHome: 95000, withdrawn: 15000, pay: 80000, withdrawals: "1 settled", reference: "WGT-SAL-3419" },
  { name: "Femi Balogun", wageetId: "ACM-0051", payrollId: "EMP-0126", bank: "Zenith Bank  •• 6791", takeHome: 150000, withdrawn: 5000, pay: 145000, withdrawals: "1 settled", reference: "WGT-SAL-3420" },
  { name: "Amaka Eze", wageetId: "ACM-0073", payrollId: "EMP-0140", bank: "UBA  •• 8130", takeHome: 110000, withdrawn: 10000, pay: 100000, withdrawals: "1 settled", reference: "WGT-SAL-3421" },
  { name: "Chidi Nwosu", wageetId: "ACM-0034", payrollId: "EMP-0168", bank: "First Bank  •• 1027", takeHome: 80000, withdrawn: 0, pay: 80000, withdrawals: "No withdrawals", reference: "WGT-SAL-3422" },
];

export const payrollWithdrawals = [
  { name: "Femi Balogun", reference: "WGT-009269", date: "28 Nov 2026", amount: 5000 },
  { name: "Ada Okafor", reference: "WGT-009258", date: "25 Nov 2026", amount: 24000 },
  { name: "Tunde Adeyemi", reference: "WGT-009243", date: "21 Nov 2026", amount: 15000 },
  { name: "Amaka Eze", reference: "WGT-009227", date: "18 Nov 2026", amount: 10000 },
  { name: "Ada Okafor", reference: "WGT-009211", date: "15 Nov 2026", amount: 36000 },
];

export const octoberSalaries = [
  { name: "Ada Okafor", payrollId: "EMP-0042", bank: "Access Bank  •• 4218", amount: 95600, reference: "WGT-SAL-3318" },
  { name: "Tunde Adeyemi", payrollId: "EMP-0108", bank: "GTBank  •• 7392", amount: 95000, reference: "WGT-SAL-3319" },
  { name: "Femi Balogun", payrollId: "EMP-0126", bank: "Zenith Bank  •• 6791", amount: 150000, reference: "WGT-SAL-3320" },
  { name: "Amaka Eze", payrollId: "EMP-0140", bank: "UBA  •• 8130", amount: 110000, reference: "WGT-SAL-3321" },
  { name: "Chidi Nwosu", payrollId: "EMP-0168", bank: "First Bank  •• 1027", amount: 80000, reference: "WGT-SAL-3322" },
];

export const septemberSalaries = [
  { name: "Ada Okafor", payrollId: "EMP-0042", bank: "Access Bank  •• 4218", amount: 120000, reference: "WGT-SAL-3218" },
  { name: "Tunde Adeyemi", payrollId: "EMP-0108", bank: "GTBank  •• 7392", amount: 95000, reference: "WGT-SAL-3219" },
  { name: "Femi Balogun", payrollId: "EMP-0126", bank: "Zenith Bank  •• 6791", amount: 150000, reference: "WGT-SAL-3220" },
  { name: "Amaka Eze", payrollId: "EMP-0140", bank: "UBA  •• 8130", amount: 110000, reference: "WGT-SAL-3221" },
  { name: "Chidi Nwosu", payrollId: "EMP-0168", bank: "First Bank  •• 1027", amount: 80000, reference: "WGT-SAL-3222" },
];

export type SalaryPayer = "organisation" | "wageet";
export type SalarySource = "api" | "file";
export type DeductionDelivery = "file" | "api";
export type PayrollPhase =
  | "pending-transfer"
  | "ready"
  | "delivery-failed"
  | "response-delayed"
  | "payroll-check"
  | "awaiting-report"
  | "report-check"
  | "wrong-report"
  | "empty-report"
  | "difference"
  | "reconciled"
  | "upload"
  | "wrong-cycle"
  | "record-errors"
  | "empty-file"
  | "file-check"
  | "missing-id"
  | "bank-check"
  | "pending-withdrawal"
  | "discrepancy"
  | "funding-gap"
  | "no-employees"
  | "no-payment"
  | "review-changes"
  | "approval"
  | "awaiting-approval"
  | "scheduled"
  | "processing"
  | "partial"
  | "paid"
  | "failed"
  | "retry-pending";

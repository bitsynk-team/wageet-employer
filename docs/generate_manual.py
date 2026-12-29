#!/usr/bin/env python3
"""Generate the Wageet Employer Portal use-case and workflow manual as HTML."""

from html import escape
from pathlib import Path

OUT = Path(__file__).with_name("Wageet-Employer-Portal-Use-Case-and-Workflow-Manual.html")


def uc(
    uid,
    name,
    role,
    description,
    preconditions,
    navigation,
    inputs,
    steps,
    validation,
    approval,
    outcome,
    verification,
    records,
    exceptions,
    status="Implemented",
):
    return {
        "id": uid,
        "name": name,
        "role": role,
        "description": description,
        "preconditions": preconditions,
        "navigation": navigation,
        "inputs": inputs,
        "steps": steps,
        "validation": validation,
        "approval": approval,
        "outcome": outcome,
        "verification": verification,
        "records": records,
        "exceptions": exceptions,
        "status": status,
    }


CASES = []

# --- Authentication ---
CASES += [
    uc(
        "UC-AUTH-01",
        "Sign in to the employer portal",
        "Employer administrator (demo user: Shai Hulud)",
        "Start an administrator session so the user can open the employer workspace.",
        "The user has a work email and a password of at least 8 characters. No live credential store exists in this prototype.",
        "Open http://localhost:3010/sign-in. This is the designed login page. The portal itself is not gated: /dashboard can also be opened without signing in.",
        "Work email (required). Password (required, minimum 8 characters).",
        [
            "Open /sign-in.",
            "Enter the work email in Enter email address.",
            "Enter the password. Use the eye icon to show or hide it.",
            "Select Sign in.",
            "On success the app opens /sign-in/verify?email=…",
        ],
        "Invalid email: “Enter the work email for this workspace.” Password shorter than 8 characters: “Password must be at least 8 characters.”",
        "None.",
        "The user is taken to the verification screen. No server session is created.",
        "The browser URL is /sign-in/verify and the heading is “Verify your sign-in”.",
        "No sign-in record is stored. Audit log does not record this demo sign-in.",
        "Wrong credentials are not checked against a server. Any well-formed email and 8+ character password proceeds. Network failure is not simulated.",
        "Partial",
    ),
    uc(
        "UC-AUTH-02",
        "Verify sign-in with a six-digit code",
        "Employer administrator",
        "Complete the second sign-in step and enter the dashboard.",
        "UC-AUTH-01 succeeded.",
        "Sign in → /sign-in/verify",
        "Six-digit verification code (required).",
        [
            "Enter any six digits in Verification code.",
            "Select Verify and continue.",
            "Optional: select Resend code. The screen shows “A new code is on its way.” No email is sent.",
        ],
        "Code must be exactly six digits: “Enter the six-digit code.”",
        "None.",
        "The app navigates to /dashboard.",
        "Dashboard heading starts with “Hello,” and the sidebar is visible.",
        "None.",
        "Any six-digit code is accepted. There is no lockout, expiry, or invalid-code path.",
        "Partial",
    ),
    uc(
        "UC-AUTH-03",
        "Request a password reset",
        "Employer administrator",
        "Start password recovery from the sign-in page.",
        "The user knows the workspace email.",
        "/sign-in → Forgot Password? Click here, or Recover account access → /forgot-password",
        "Work email (required). The field is prefilled with Shai.hulud@gmail.com.",
        [
            "Open /forgot-password.",
            "Confirm or edit Work email.",
            "Select Send reset link.",
        ],
        "Empty or invalid email: “Enter the email you use for your employer workspace.”",
        "None.",
        "The app opens /forgot-password/sent?email=… with “Check your email”.",
        "The sent page names the email and offers Open reset link.",
        "None. No email is delivered.",
        "Resend reset link only shows “Reset link sent again.” Unknown emails still receive the same confirmation copy.",
        "Partial",
    ),
    uc(
        "UC-AUTH-04",
        "Set a new password",
        "Employer administrator",
        "Choose a replacement password after opening the reset link.",
        "The user opened /reset-password from the sent page or a reset link.",
        "/forgot-password/sent → Open reset link → /reset-password",
        "New password and Confirm password. Rules: minimum 8 characters, at least one letter, at least one number.",
        [
            "Enter New password.",
            "Enter Confirm password.",
            "Select Save Password.",
        ],
        "Rules not met: “Choose a password that meets every requirement.” Mismatch: “Enter the same password in both fields.”",
        "None.",
        "The app returns to /sign-in.",
        "Sign-in page is shown. The new password is not stored.",
        "None.",
        "The previous password is not checked. This is a UI-only reset.",
        "Partial",
    ),
    uc(
        "UC-AUTH-05",
        "Sign out",
        "Signed-in administrator",
        "End the administrator session on this device.",
        "The portal shell is open.",
        "Sidebar footer → Sign out",
        "None.",
        [
            "Select Sign out in the sidebar footer.",
            "Read “Sign out of Wageet?” and “This ends your administrator session on this device.”",
            "Select Sign out, or Stay signed in to cancel.",
        ],
        "None.",
        "None.",
        "The app navigates to /sign-in.",
        "The sign-in page is visible.",
        "None.",
        "Sign-out does not clear in-memory portal state. A full page refresh reseeds demo data.",
        "Partial",
    ),
]

# --- Get Started ---
CASES += [
    uc(
        "UC-GS-01",
        "Complete workplace setup from Get Started",
        "Workspace owner / administrator",
        "Finish the eight setup steps that enable earned wage access.",
        "The administrator can open the portal.",
        "Sidebar → Get Started → /get-started",
        "Depends on each step.",
        [
            "Open Get Started.",
            "Expand Organization Setup and complete Organization Details, Payroll Cycle, and Set Your Access Policy.",
            "Expand Employees Setup and complete Add Employees and Complete Bank Details.",
            "Expand Earnings & Funding Setup and complete Submit Work Records and Prepare Funding.",
            "Optional: use the Salary Payments card if Wageet should pay remaining salaries.",
        ],
        "Each step has its own validation. The checklist marks a step done only when the matching store flag is set.",
        "None for setup itself. Salary approval later requires the named payroll approver.",
        "When all eight steps are done the heading becomes “Your workplace is ready”.",
        "Each section shows “n of n done”. Funding is done only after fundingPhase is done.",
        "Organisation, payroll, policy, invitations, banks, records, and funding flags live in session memory.",
        "Default demo data already has organisation, payroll, and a current policy. Get Started still starts with policySaved false, so the policy step can appear incomplete until saved from setup.",
    ),
    uc(
        "UC-GS-02",
        "Save organisation details during setup",
        "Administrator",
        "Record the company details employees will see.",
        "Get Started is open.",
        "Get Started → Organization Details → /get-started/organisation",
        "Required: Legal organization name, Display name, Country, Employee contact email. Time zone is read-only Africa/Lagos · WAT. Logo is optional PNG/JPG up to 5 MB.",
        [
            "Open Organization Details.",
            "Optionally upload a logo.",
            "Complete the required fields.",
            "Save.",
        ],
        "“Enter your legal company name.” “Enter your display name.” “Enter a country.” “Enter your HR or payroll contact email.” Logo error: “We couldn’t upload this file. Choose a PNG or JPG smaller than 5 MB and try again.”",
        "None.",
        "Toast “Organization details saved.” The checklist marks the step done and returns to /get-started.",
        "Get Started shows Organization Details as done.",
        "Account Settings → Organisation shows the saved details.",
        "Logo filename is not stored on the organisation record.",
        "Partial",
    ),
    uc(
        "UC-GS-03",
        "Set the payroll cycle during setup",
        "Administrator",
        "Choose how often employees are paid and when withdrawals close.",
        "Get Started is open.",
        "Get Started → Payroll Cycle → /get-started/payroll",
        "Pay frequency Monthly, Weekly, or Daily. Currency is NGN. Monthly dates, or weekly/daily menus, are required.",
        [
            "Choose the frequency.",
            "Set the earning period, payday, and withdrawal cut-off for that frequency.",
            "Save. If leaving with unsaved changes, use Keep editing or Discard changes.",
        ],
        "Monthly save requires the earning period, payday, and withdrawal cut-off.",
        "None.",
        "Toast “Payroll cycle saved.”",
        "Get Started shows the saved frequency. Settings → Payroll schedule shows the same cycle.",
        "Payroll schedule in Account Settings.",
        "Exceptions added here last for the session only.",
    ),
    uc(
        "UC-GS-04",
        "Set the first access policy from setup",
        "Administrator",
        "Define eligibility and withdrawal limits before employees can withdraw.",
        "Get Started is open.",
        "Get Started → Set Your Access Policy → /access-policy/edit?from=setup",
        "Employer access percentage, minimum employment duration, per transaction, per day, per payroll cycle, minimum withdrawal, maximum withdrawals per cycle.",
        [
            "Open the setup policy form. Back returns to Get Started.",
            "Enter the limits.",
            "Select Save policy.",
        ],
        "Percentage 1–70. Limits must nest: transaction ≤ day ≤ cycle. Minimum cannot exceed the transaction limit. Store also rejects minimum below ₦1,000. Requests must be at least 1.",
        "None.",
        "Toast “Access policy saved. Withdrawals stay off until funding is complete.”",
        "Get Started marks the policy step done. /access-policy shows the rules.",
        "Access Policy overview.",
        "Cancel with unsaved edits opens Discard your changes?",
    ),
    uc(
        "UC-GS-05",
        "Invite employees during setup",
        "Administrator",
        "Send the first employee invitations.",
        "Get Started is open.",
        "Get Started → Add Employees → /get-started/employees",
        "Individual: Invitation email and Employment start date are required. Account Number and Bank Name are optional. Spreadsheet: CSV template /templates/employee-invitations.csv.",
        [
            "Choose Add Individually or Upload a Spreadsheet.",
            "Enter rows or upload the CSV.",
            "Select Send invitation.",
        ],
        "“Enter each email and start date.” Non-CSV: “Use the CSV template so Wageet can show invitation results. No invitations have been sent.” Unreadable file: “Wageet could not read that file. Use the invitation template. No invitations have been sent.”",
        "None. Invitations are not blocked on bank verification.",
        "The app opens Invitation results.",
        "/get-started/employees/results lists each row.",
        "Invitation results and later Employees → Invited.",
        "The chooser mentions .xlsx, but only .csv is processed.",
        "Partial",
    ),
    uc(
        "UC-GS-06",
        "Complete employee bank details during setup",
        "Administrator",
        "Add receiving accounts so employees can be paid withdrawals.",
        "Invitations have been sent, or seed bank rows exist.",
        "Get Started → Complete Bank Details → /get-started/banks, or Invitation results → Review Account Details",
        "Bank Name and Account Number.",
        [
            "Open a row that still needs details.",
            "Enter bank and account number.",
            "Save.",
        ],
        "“Enter bank details to request verification.”",
        "None.",
        "Toast “Bank details submitted for verification.” When every row is Verified, banksReady becomes true.",
        "Get Started marks Complete Bank Details done.",
        "Employee profiles and the banks table.",
        "Demo verification accepts specific account numbers only.",
        "Partial",
    ),
    uc(
        "UC-GS-07",
        "Submit work records during setup",
        "Administrator",
        "Confirm earnings so employees have a withdrawable balance.",
        "Employees exist.",
        "Get Started → Submit Work Records → /get-started/records",
        "A .csv or .xlsx file. Template: /templates/work-records.csv.",
        [
            "Upload the file.",
            "The app checks the extension only and marks records submitted.",
        ],
        "Wrong extension: “We couldn’t read this file. Use a CSV or XLSX file with the template’s column headings. No records have been saved.”",
        "None.",
        "Toast “Work records submitted.” Demo imported rows are merged into the record list.",
        "Get Started marks the step done. Work Records shows the records.",
        "/work-records and /work-records/all.",
        "File contents are not parsed. Any valid extension is treated as the designed demo import.",
        "Partial",
    ),
    uc(
        "UC-GS-08",
        "Fund the Wageet balance during setup",
        "Administrator",
        "Make money available for employee withdrawals.",
        "Organisation setup can be in progress. Withdrawals stay off until funding is complete.",
        "Get Started → Prepare Funding → /get-started/funding",
        "Transfer amount of at least ₦1,000, or a preset of ₦10,000 / ₦15,000 / ₦20,000 / ₦50,000.",
        [
            "Enter the amount and select Continue to transfer.",
            "Send the exact amount to account 0004106101 at Titan Trust Bank, account name Wageet / Acme Foods Ltd. The account lasts 10 minutes.",
            "Select I’ve made the transfer. This only moves the flow to confirming. It is not bank confirmation.",
            "On the confirming screen, select Bank confirmed the deposit only after the demo confirmation step.",
            "If the account expires, select Generate new account, or I already transferred if money was already sent.",
        ],
        "Amount below ₦1,000: “Enter an amount or choose a preset.” Permanent accounts require the authorisation checkbox: “Authorise the accounts before they can be created.”",
        "None.",
        "After Bank confirmed the deposit, toast “Your bank confirmed the deposit.” and the checklist funding step completes.",
        "Get Started shows Prepare Funding as done. Dashboard balance increases.",
        "Dashboard available balance. Funding history may not gain a new ledger row because completeFunding does not call addFunds.",
        "I’ve made the transfer is not confirmation. Permanent-account creation credits ₦50,000 without a top-up row.",
        "Partial",
    ),
]

# --- Dashboard and funding ---
CASES += [
    uc(
        "UC-DASH-01",
        "Review the payroll-cycle dashboard",
        "Administrator",
        "See funding, withdrawals, attention items, and cycle status.",
        "Portal is open.",
        "Sidebar → Dashboard → /dashboard",
        "None.",
        [
            "Open Dashboard.",
            "Review Available funding balance, cycle cards, recent activity, and Needs attention.",
            "Use Add funds, Funding history, Review deductions, or the attention links.",
        ],
        "None.",
        "None.",
        "The administrator can see the November 2026 cycle position.",
        "Balance, activity rows, and attention links are visible.",
        "Dashboard, Transactions, Work Records, Payroll close.",
        "The earnings chart tooltip is illustrative. Export transactions only shows a toast.",
        "Partial",
    ),
    uc(
        "UC-FUND-01",
        "Add funds from the dashboard",
        "Administrator",
        "Create a one-time transfer account to top up the Wageet balance.",
        "Dashboard is open.",
        "Dashboard → Add funds → /dashboard/add-funds",
        "Transfer amount of at least ₦1,000 or a preset.",
        [
            "Enter the amount.",
            "Select Continue To Transfer.",
            "Transfer to 0004106101, Titan Trust Bank, Wageet / workspace name. The account expires in 10 minutes.",
            "Select I’ve made the transfer.",
        ],
        "“Enter an amount or choose a preset.”",
        "None.",
        "The app sets funding to confirming and opens /transactions?type=Top-up.",
        "Funding history opens. The dashboard balance does not increase on this path.",
        "Funding history. Seed top-up WGT-FD-061 remains the existing ledger example.",
        "This path does not call completeFunding or addFunds, so the balance and ledger are not updated. Treat confirmation as incomplete.",
        "Partial",
    ),
    uc(
        "UC-DASH-02",
        "Review notifications and publish an employee update",
        "Administrator",
        "Read workplace alerts and publish an employee-app update.",
        "Dashboard is open.",
        "Dashboard bell → /dashboard/notifications",
        "Employee update text when publishing.",
        [
            "Open the notification centre.",
            "Select Mark all as read.",
            "Select Write an update, enter the message, and publish.",
        ],
        "None documented beyond the form being present.",
        "None.",
        "Alerts are marked read. Publishing shows “Update published to the employee app.”",
        "Unread dots clear. The toast confirms the update.",
        "Notification centre. Header notices on other pages use a separate seed list.",
        "Workplace alerts are hardcoded in the page, not the store notices.",
        "Partial",
    ),
]

# --- Employees ---
CASES += [
    uc(
        "UC-EMP-01",
        "Find and review employees",
        "Administrator. Designed People operations role can view and manage employees, but the UI does not enforce roles.",
        "Locate an employee and open the profile.",
        "Employees exist in the workspace.",
        "Sidebar → Employees → All employees → /employees",
        "Optional search, status, and sort.",
        [
            "Open Employees.",
            "Stay on ALL EMPLOYEES or switch to INVITED.",
            "Search, filter by status, or sort Name A–Z / Name Z–A.",
            "Open the row menu and choose View profile or Invitation details.",
        ],
        "None.",
        "None.",
        "The matching directory is shown.",
        "The profile heading is the employee name and code, for example Ada Okafor · EMP001.",
        "/employees and /employees/[id].",
        "No matches shows “No matching employees” with Clear filters. Seed IDs are EMP001–EMP009. Work-record rows use EMP004 for Ngozi and EMP005 for Fatima.",
    ),
    uc(
        "UC-EMP-02",
        "Invite an employee",
        "Administrator",
        "Add a person to the workspace and send an invitation.",
        "The email is not already in the workspace.",
        "Employees → Invite employee, or sidebar Employees → Add New → /employees?invite=1",
        "Required: Name, Email, Employment start date. Optional: Account Number, Bank Name. Add Another Employee can add more rows.",
        [
            "Open Add Employee.",
            "Enter the required fields.",
            "Optionally enter bank details. Demo verification succeeds for account 1023456789.",
            "Select Send invitation.",
        ],
        "“Enter the name, email, and start date.” Store: “Enter the employee’s name.” “Enter a valid work email.” “That email is already in this workspace.” Unverified account: “Couldn't verify Account number”.",
        "None. Bank verification does not block the invitation.",
        "The directory switches to Invited and shows “Invitation sent.”",
        "The new row appears on the Invited tab with status Invited.",
        "/employees?view=invited and the invitation profile.",
        "Duplicate email is rejected. Account verification failure can be shown without blocking send, depending on the row state.",
    ),
    uc(
        "UC-EMP-03",
        "Export employees or invitations",
        "Administrator",
        "Download the current directory.",
        "Employees or invitations exist.",
        "Employees → Export",
        "Format: Export PDF or Export CSV.",
        [
            "Open Export.",
            "Choose PDF or CSV.",
        ],
        "None.",
        "None.",
        "A file download starts in the browser.",
        "The page subtitle changes to the exported state.",
        "The downloaded file. No export history is stored.",
        "Empty directory still allows the export dialog; the file may contain headers only.",
    ),
    uc(
        "UC-EMP-04",
        "Edit employment details",
        "Administrator",
        "Update department or start date.",
        "The employee profile is open.",
        "Employees → profile → Edit employment, or /employees/[id]?edit=1",
        "Department and start date.",
        [
            "Open Edit employment.",
            "Change department or start date.",
            "Select Save changes.",
        ],
        "Save changes stays disabled until a value changes.",
        "None.",
        "The profile shows the updated employment details.",
        "Overview reflects the new department or date.",
        "Employee profile.",
        "Unknown employee: “That employee is not in this workspace.”",
    ),
    uc(
        "UC-EMP-05",
        "Add or replace receiving bank details",
        "Administrator",
        "Verify the account that receives withdrawals.",
        "The employee is Active or otherwise present.",
        "Employee profile → Add bank details or Replace bank details",
        "Bank name and account number.",
        [
            "Open Receiving bank details.",
            "Enter the account.",
            "Select Verify account.",
            "Confirm the receiving account if verification succeeds.",
        ],
        "Demo verification succeeds for 1023456789 or 0123456790. Other numbers show “Account could not be verified”.",
        "None.",
        "Toast “Receiving account saved.” Account status becomes Verified.",
        "The profile no longer shows Bank details missing.",
        "Employee profile and Access Policy preview missing-account scenario.",
        "Failed verification leaves the account unverified. Preview of Tomi still shows ₦0 until bank details are reviewed.",
        "Partial",
    ),
    uc(
        "UC-EMP-06",
        "End or restore workplace access",
        "Administrator",
        "Deactivate or reactivate an employee.",
        "The employee profile is open.",
        "Employee profile → Edit employment → End workplace access or Restore workplace access",
        "Confirmation only.",
        [
            "Open the confirmation dialog.",
            "Select End access or Restore access.",
        ],
        "None.",
        "None.",
        "Toast “Workplace access ended.” or “Workplace access restored.” Status becomes Inactive or Active.",
        "The profile banner shows Employment inactive or the active overview.",
        "Employees directory status filter.",
        "Inactive employees remain in the directory. This is not a delete.",
    ),
    uc(
        "UC-EMP-07",
        "Correct or resend an invitation",
        "Administrator",
        "Fix a failed or pending invitation.",
        "The employee status is Invited, or the invitation view is open.",
        "Employees → Invited → Invitation details",
        "Replacement email when correcting.",
        [
            "Open the invitation.",
            "Select Resend invitation, or Correct email and Send invitation.",
        ],
        "A valid replacement email is required on the correct-email dialog.",
        "None.",
        "Toast “Invitation resent.” or “Replacement invitation sent.”",
        "The invitation view remains Pending acceptance.",
        "Invited tab.",
        "Fatima Yusuf is seeded as Inactive with Delivery failed and appears on All employees, not Invited.",
        "Partial",
    ),
]

# --- Work records ---
CASES += [
    uc(
        "UC-WR-01",
        "Review earnings sources and attention items",
        "Administrator",
        "See how earnings arrive and which records need review.",
        "Portal is open.",
        "Sidebar → Work Records → /work-records",
        "None.",
        [
            "Open Work records.",
            "Review Salary accrual, Payroll sync, and Manual uploads.",
            "Open Needs attention items or View all records.",
        ],
        "None.",
        "None.",
        "The overview shows sources, attention, and latest activity.",
        "Source cards and attention rows are visible.",
        "/work-records, /work-records/held, /work-records/sources.",
        "Overdue delivery can be opened from the overview when that state is present.",
    ),
    uc(
        "UC-WR-02",
        "Add a work record manually",
        "Administrator",
        "Confirm hours and earnings for one employee.",
        "The employee exists.",
        "Work Records → All Work records → Add record, or sidebar Add New → /work-records/all?add=1",
        "Employee, work date, hours, and earnings. Past-period add is available from the same dialog.",
        [
            "Select Add record.",
            "Choose the employee and enter date, hours, and earnings.",
            "Save.",
        ],
        "“Choose an employee.” “Enter the work date.” “Enter the hours.” “Enter the earnings.”",
        "None.",
        "The record is added as Confirmed. The success notice currently names Ada even if another employee was chosen.",
        "The record appears on All records.",
        "/work-records/all.",
        "The hardcoded Ada success copy is a known demo defect.",
        "Partial",
    ),
    uc(
        "UC-WR-03",
        "Correct a work record",
        "Administrator",
        "Change hours or earnings on an existing record.",
        "The record exists.",
        "Work Records → All records → open the record → Correct record",
        "Corrected hours and earnings.",
        [
            "Open the record.",
            "Select Correct record.",
            "Enter the corrected values and save.",
        ],
        "The same required fields as add record.",
        "None.",
        "Toast “Work record corrected.” Status becomes Corrected.",
        "The directory status filter Corrected shows the row.",
        "/work-records/all.",
        "Held records must be resolved from the attention queue rather than this dialog.",
    ),
    uc(
        "UC-WR-04",
        "Upload and review a spreadsheet",
        "Administrator",
        "Import many work records and resolve row errors before posting.",
        "The template columns are known: employee_id, work_date, confirmed_hours, earnings_ngn.",
        "Work Records → Upload records → /work-records/upload. Template download is on that page. Past period: /work-records/upload/past.",
        "A .csv or .xlsx file.",
        [
            "Upload the file. Any .csv or .xlsx is accepted by extension and opens the designed review demo.",
            "On Review spreadsheet, inspect chips such as Invalid amount, Unmatched ID, Duplicate excluded.",
            "Correct row 3 if the amount is invalid, then Revalidate row.",
            "When rows are ready, select Post 2 records or Post record.",
        ],
        "Invalid extension: “File could not be read. Check the template headings and upload the file again.”",
        "None.",
        "November and past-period posts call markRecordsSubmitted. The default amount-error post opens /work-records?posted=amount and may not add rows to the store.",
        "Submission details or the overview banner confirms the post.",
        "/work-records/upload/submission, /work-records/all, /work-records.",
        "File contents are not parsed. The unmatched-row employee select does not change state. Amount-review post is partial.",
        "Partial",
    ),
    uc(
        "UC-WR-05",
        "Resolve held records and attention issues",
        "Administrator",
        "Clear unmatched IDs, conflicting earnings, or unpaid leave.",
        "Attention items exist.",
        "Work Records → Needs attention, or /work-records/held",
        "Depends on the issue: match an employee, keep or adjust a conflicting amount, or apply leave.",
        [
            "Open the held queue.",
            "Open Match employee ID, Compare work records, or Review unpaid leave.",
            "Confirm the designed action: Confirm match and post, Keep current record, Apply −₦1,500, or Apply leave adjustment.",
        ],
        "Unknown issue: “That review is not open.”",
        "None.",
        "Toast “Marked as reviewed.” The item leaves the attention list.",
        "/work-records/held shows the remaining queue, or “All held records have been resolved.”",
        "Work records overview and held queue.",
        "Match copy hardcodes “Matching employee at Acme Foods”.",
        "Partial",
    ),
    uc(
        "UC-WR-06",
        "Configure salary accrual, payroll sync, and manual uploads",
        "Administrator",
        "Choose how confirmed earnings enter Wageet.",
        "Work Records is open.",
        "Work Records → Manage sources → /work-records/sources",
        "Salary basis Calendar days or Scheduled weekdays. Manual schedule Weekly or As needed. Payroll connection actions.",
        [
            "Open Earnings sources.",
            "Open Salary accrual and Edit setup if needed. Choosing an already assigned employee opens Employee already assigned.",
            "Open Payroll sync to connect, review held rows, or reconnect after an overdue delivery.",
            "Open Manual uploads to set the upload schedule or upload records.",
        ],
        "Reconnect and connect screens do not validate a live token.",
        "None.",
        "The chosen source remains available from Work Records.",
        "Source pages show the saved schedule or connection state.",
        "/work-records/salary, /work-records/sync, /work-records/manual.",
        "These screens are demo state machines. Connect payroll shows a schedule toast only.",
        "Partial",
    ),
    uc(
        "UC-WR-07",
        "Export work records",
        "Administrator",
        "Download the record directory.",
        "Records exist.",
        "Work Records → All records → Export",
        "CSV or XLSX.",
        ["Open Export.", "Choose the format."],
        "None.",
        "None.",
        "A browser download starts.",
        "The file is saved locally.",
        "The downloaded file.",
        "No export audit row is written.",
    ),
]

# --- Access policy ---
CASES += [
    uc(
        "UC-POL-01",
        "Review the current and scheduled access policy",
        "Administrator",
        "See the withdrawal rules that apply now and the rules scheduled for the next cycle.",
        "A current policy exists in the default workspace. Seed: 60%, 30 days, ₦40,000 / ₦60,000 / ₦300,000, minimum ₦1,000, 3 requests.",
        "Sidebar → Access Policy → /access-policy",
        "None.",
        [
            "Open Access policy.",
            "Use Current policy and Scheduled policy tabs.",
            "Select Preview employee view to see an example employee outcome.",
        ],
        "None.",
        "None.",
        "The rules and withdrawal checks are displayed. Wageet caps the employer percentage at 70%.",
        "Current rules show 60% unless a later save changed them.",
        "/access-policy.",
        "Empty state appears when there is no current policy and no schedule: “No access policy yet”.",
    ),
    uc(
        "UC-POL-02",
        "Edit and schedule a policy change",
        "Administrator",
        "Change limits for the next payroll cycle.",
        "A current policy exists.",
        "Access Policy → Edit policy → /access-policy/edit. Scheduled edit: Edit scheduled policy → /access-policy/edit?schedule=1",
        "All policy fields listed in UC-GS-04.",
        [
            "Open the configure form.",
            "Change the fields. Maximum withdrawals per cycle accepts a new number.",
            "Select Save policy. If save fails, the screen keeps the entries and offers Retry save.",
            "If leaving with unsaved edits, confirm Discard changes or Keep editing.",
        ],
        "UI messages include “Enter 1–70%. Wageet sets the maximum.”, “Enter an amount up to the daily limit.”, “Enter an amount up to the payroll-cycle limit.”, “Enter an amount up to the per-transaction limit.”, “Enter at least one withdrawal.” Store also enforces minimum ₦1,000.",
        "None.",
        "Toast “Policy scheduled for 1 December 2026.” Current rules stay in force until that date.",
        "Access Policy → Scheduled policy shows the new limits.",
        "/access-policy?view=scheduled.",
        "Invalid values stay on the form. Save error is a designed retry state, not a live network check.",
    ),
    uc(
        "UC-POL-03",
        "Cancel a scheduled policy",
        "Administrator",
        "Withdraw a policy that has not started.",
        "A scheduled policy exists.",
        "Access Policy → Scheduled policy → Cancel schedule",
        "Confirmation only.",
        [
            "Open the scheduled tab.",
            "Select Cancel schedule.",
            "Confirm.",
        ],
        "None.",
        "None.",
        "If a current policy exists: “Scheduled policy cancelled. The current policy stays in place.” If this was the first schedule: “Scheduled policy cancelled. Employees have no access policy until you schedule one.”",
        "The scheduled tab no longer shows the cancelled rules.",
        "/access-policy.",
        "Cancelling the first schedule leaves employees with no policy.",
    ),
    uc(
        "UC-POL-04",
        "Preview employee impact",
        "Administrator",
        "See how limits, pending withdrawals, missing bank details, cut-off, and tenure change the next withdrawal.",
        "A policy exists.",
        "Access Policy → Preview employee view → /access-policy/preview",
        "Scenario menu: Full employer allowance, Personal limits locked, Withdrawal pending, Receiving account missing, Payroll cut-off reached, Withdrawal count reached, Daily limit partly used, Recently hired employee.",
        [
            "Open the preview.",
            "Open the scenario menu and choose a scenario.",
            "If the scenario is Receiving account missing, use Review Tomi’s bank details.",
        ],
        "None.",
        "None.",
        "The preview shows Maximum next withdrawal. The default example is ₦35,600. Blocked scenarios show ₦0.",
        "The selected scenario label and amount are visible.",
        "/access-policy/preview. Bank follow-up is /employees/tomi.",
        "Missing account is the only blocked scenario that offers the bank-details link.",
    ),
]

# --- Payroll, salary, transactions ---
CASES += [
    uc(
        "UC-PAY-01",
        "Choose who pays salaries on payday",
        "Administrator. Copy says only the workspace owner can reassign approval.",
        "Decide whether the organisation or Wageet pays remaining salaries.",
        "Payroll schedule exists. Default demo payer is the organisation.",
        "Account Settings → Payroll schedule → Salary payments → Manage → /settings/payroll/payments",
        "Who pays: My organisation or Wageet. If Wageet: source Acme payroll API or Excel or CSV file; optional checkbox My payroll already deducts Wageet withdrawals.",
        [
            "Open payment settings.",
            "Select My organisation or Wageet.",
            "If the organisation pays, use Set up delivery to open payroll deductions.",
            "If Wageet pays, choose the source, decide whether amounts are already net of withdrawals, and note the sole payroll approver.",
        ],
        "None beyond the designed conflict banner.",
        "Salary approval later requires the named approver. Roles do not grant approval.",
        "Organisation path keeps salaryPayer as organisation. Wageet path starts setup.",
        "The Salary payments card shows Optional, Set up, Needs attention, or Enabled.",
        "/settings/payroll/payments, /payroll.",
        "Tax, pension, and other deductions are calculated by the organisation. This portal does not calculate them.",
    ),
    uc(
        "UC-PAY-02",
        "Enable salary payments by Wageet",
        "Administrator",
        "Turn on Wageet payday disbursement.",
        "Wageet is selected as the payer.",
        "/settings/payroll/payments with Wageet selected. Alternative: Integrations → Salary payments, or Get Started salary card.",
        "Source and the already-deducted checkbox.",
        [
            "Select Enable salary payments.",
            "The first click shows the designed conflict: “Salary payments are still on in Acme payroll”.",
            "Turn salary transfers off in the other payroll system, then select Check connection.",
            "The store saves the setup and shows “Salary payments by Wageet are enabled.”",
        ],
        "Conflict banner until Check connection is used.",
        "Approver must already be named. Change opens /roles.",
        "salaryEnabled becomes true. File source moves payroll to upload. API source moves payroll to approval.",
        "Payment settings show Enabled. /payroll shows the Wageet run.",
        "/payroll, /dashboard/payroll-close, /transactions/salaries.",
        "The conflict step is a designed demo, not a live connection test. Paying twice is warned in copy only.",
        "Partial",
    ),
    uc(
        "UC-PAY-03",
        "Close payroll when the organisation pays salaries",
        "Administrator / payroll manager (designed)",
        "Send settled Wageet withdrawals to the organisation payroll so remaining salaries can be paid outside Wageet.",
        "Withdrawals are closed. Default monthly cut-off is 28 Nov · 23:59 WAT. Payday is 30 Nov 2026. Deduction delivery is PaidHR workbook or Acme payroll API.",
        "Sidebar → Payroll → Open payroll close → /dashboard/payroll-close. Method can be changed at /integrations/payroll-deductions.",
        "For file delivery: the PaidHR workbook download, then the organisation payroll report upload. For API: send and wait for the payroll response.",
        [
            "Open Payroll and confirm the run is Ready to close.",
            "Open payroll close.",
            "If a transfer is still pending, wait. Download payroll file / Send to payroll stays disabled while phase is pending-transfer.",
            "Select Download payroll file or Send to payroll.",
            "File path: import the workbook in PaidHR under Payroll → Changes → Bulk Payroll Change, then Choose report.",
            "If the report is for October or has no rows, upload the November report.",
            "If Femi’s ₦5,000 deduction is missing, correct payroll and upload again.",
            "When reconciled, pay remaining salaries in the organisation payroll. Wageet does not disburse them on this path.",
        ],
        "Pending transfer blocks send. Locked phases prevent a second deduction send: “November payroll is locked to prevent duplicate deductions.”",
        "None on this path. The organisation pays salaries outside Wageet.",
        "File download toast “November payroll file downloaded.” API toast “Deductions sent to Acme payroll.” Reconciled copy: “All 4 deductions match”.",
        "Payroll close shows Matched. /payroll shows November payroll matched.",
        "/dashboard/payroll-close, /payroll, /integrations/payroll-deductions.",
        "Wrong report, empty report, difference, delivery failed, and response delayed are designed states. Report upload is simulated. confirmPayrollReport exists in the store but the close screen auto-advances after report-check.",
        "Partial",
    ),
    uc(
        "UC-PAY-04",
        "Match an employee payroll ID",
        "Administrator",
        "Link a Wageet employee to the payroll identifier before deductions or salary pay.",
        "Femi Balogun is unmatched, or the missing-ID state is open.",
        "Integrations → Payroll deductions → Match employee, or payroll close blocker Match employee",
        "The matching payroll employee.",
        [
            "Open the match dialog.",
            "Confirm the match.",
        ],
        "None beyond the dialog.",
        "None.",
        "femiMatched becomes true. If the close was blocked on missing ID, the run can return to approval.",
        "The matching table shows Matched and payroll ID EMP-0126.",
        "/integrations/payroll-deductions.",
        "Directory employee IDs remain EMP001-style. Salary tables use EMP-0042 and ACM-0018.",
    ),
    uc(
        "UC-PAY-05",
        "Prepare and approve Wageet salary payments",
        "Initiator: administrator. Approver: Shai Hulud or Bola Adebayo, whichever is the sole payroll approver.",
        "Import take-home or final amounts, clear blockers, and schedule payday transfers.",
        "Wageet salary payments are enabled. Funding balance must cover the due amount. Demo due on payday is ₦465,000 after ₦90,000 early withdrawals from ₦555,000 take-home.",
        "Payroll → payroll close → /dashboard/payroll-close with Wageet payer. Tracking: /transactions/salaries?view=tracking",
        "API sync, or a payroll file with Payroll ID and Take-home pay (NGN) or Final payment (NGN) for 1–30 Nov 2026.",
        [
            "If the source is a file, upload it on payroll close. Designed failures: wrong cycle, record errors, empty file, no employees.",
            "Review Take-home ₦555,000, Already paid ₦90,000, Due ₦465,000.",
            "Clear blockers: Match employee, Verify account, Check status, Sync again, or Add funds.",
            "If the signed-in profile name equals the approver, select Approve and schedule.",
            "If another person is the approver, select Send for approval. The run waits in awaiting-approval.",
            "After approval, the toast is “Salaries approved and scheduled for 30 Nov 2026.”",
            "Open Track payments to monitor processing.",
        ],
        "Approve and schedule stays disabled while blockers remain. Funding gap asks for ₦55,000 more in the designed shortfall.",
        "Only the named payroll approver can approve. The other administrator can only send for approval. Roles do not grant this.",
        "Phase becomes scheduled. Payments are not automatically moved to processing on payday in this prototype.",
        "Payroll close shows Salaries scheduled. /payroll shows Scheduled.",
        "/dashboard/payroll-close, /payroll, /transactions/salaries.",
        "There is no reject-approval button. Cancel schedule is available after scheduling and returns the run to review-changes. Processing, partial, failed, and paid are demo phases; startSalaryProcessing is not called from the UI.",
        "Partial",
    ),
    uc(
        "UC-PAY-06",
        "Cancel a scheduled salary run",
        "Administrator",
        "Stop salary payments that have been scheduled but not completed.",
        "The run is scheduled.",
        "Payroll close → Salaries scheduled → Cancel schedule",
        "Confirmation in the designed dialog.",
        [
            "Open the scheduled close screen.",
            "Select Cancel schedule.",
        ],
        "None.",
        "None.",
        "Toast “Scheduled salary payments were cancelled.” Phase becomes review-changes.",
        "Payroll close returns to the review table.",
        "/dashboard/payroll-close.",
        "Cancellation is not a bank reversal. There is no completed-payment reversal flow.",
    ),
    uc(
        "UC-PAY-07",
        "Track, retry, and export salary payments",
        "Administrator",
        "Monitor payday transfers and retry a failed employee payment.",
        "Salaries have been scheduled or a tracking phase is open.",
        "Sidebar → Transactions → Salary payments → /transactions/salaries. Tracking view: ?view=tracking",
        "None for tracking. Retry confirms the failed amount.",
        [
            "Open Salary payments.",
            "If the cycle has no scheduled run, the page shows “No salary payments this cycle”.",
            "On tracking, review Paid, Pending, and Failed amounts. Demo payday total is ₦465,000.",
            "Select Check status to advance the designed processing → partial → failed path.",
            "If Femi’s payment failed, select Retry payment and confirm Retry ₦145,000.",
            "Open View receipt or Export report.",
            "Use the cycle selector for October, September, or All payments.",
        ],
        "None.",
        "None after approval.",
        "Retry moves the designed run toward retry-pending. Store retrySalaryPayment can mark Femi paid with “Femi Balogun’s salary was paid.” The salaries page mainly changes phase through the UI.",
        "Row status shows Processing, Pending, Failed, or Paid. History shows October ₦530,600 and September ₦555,000.",
        "/transactions/salaries.",
        "Receipts and exports are UI-only. There are no itemised payslips and no employee notification send.",
        "Partial",
    ),
    uc(
        "UC-TX-01",
        "Review employee withdrawals and funding history",
        "Administrator",
        "Find withdrawals, pending payouts, failures, reversals, adjustments, and top-ups.",
        "Ledger seed data exists.",
        "Sidebar → Transactions → Employee withdrawals → /transactions. Funding: /transactions?type=Top-up. Salary: /transactions/salaries.",
        "Optional cycle, status, and search.",
        [
            "Open Employee withdrawals.",
            "Choose November 2026, October 2026, September 2026, or All pay cycles.",
            "Filter Successful, Pending, Failed, Reversed, or Adjusted.",
            "Search a reference such as WGT-009142.",
            "Open View details.",
        ],
        "None.",
        "None.",
        "The ledger shows the matching rows and stats.",
        "A known successful row is Ada Okafor WGT-009142 for ₦12,500.",
        "/transactions and /transactions/[id].",
        "September has no withdrawals. Empty ledger offers Add funds. Search with no match shows the unmatched state.",
    ),
    uc(
        "UC-TX-02",
        "Request a payout review",
        "Administrator",
        "Ask Wageet to review a failed withdrawal without changing the original payroll amount.",
        "The withdrawal failed and no review is complete. Example: Mariam Bello WGT-009128.",
        "Transactions → Failed → Review payout, or /transactions/wgt-009128 → Request review",
        "Reason: Check transfer status, Employee reports a debit, or Check payroll deduction.",
        [
            "Open the failed withdrawal.",
            "Select Request review.",
            "Choose a reason and submit.",
        ],
        "A reason is required by the dialog.",
        "None.",
        "The withdrawal is marked review requested. Copy: “Requesting a review keeps the original payout and payroll amount unchanged.”",
        "The detail page shows the review state. Failed payouts count ₦0 toward payroll.",
        "/transactions/wgt-009128. Completed example: /transactions/wgt-acm-0508.",
        "Review does not retry the bank transfer. Reversed and Adjusted rows are historical states, not actions the administrator starts here.",
        "Partial",
    ),
    uc(
        "UC-TX-03",
        "Export withdrawals or top-ups",
        "Administrator",
        "Download the current ledger view.",
        "The ledger is open.",
        "Transactions → Export",
        "Scope Current view or All pay cycles. Format CSV or XLSX.",
        [
            "Open Export transactions.",
            "Choose scope and format.",
            "Download.",
        ],
        "None.",
        "None.",
        "A browser download starts. Successful rows include payroll impact; failed rows contribute 0.",
        "The file is saved locally.",
        "The downloaded file.",
        "No export is written to the audit log by this action.",
    ),
]

# --- Roles ---
CASES += [
    uc(
        "UC-ROLE-01",
        "Review roles, team members, and permission sets",
        "Administrator. Designed Team access extra permission is Manage roles and invites. The UI does not hide this module.",
        "See who can use the portal and what each role can do.",
        "Portal is open.",
        "Sidebar → Roles & Permission → /roles",
        "None.",
        [
            "Open Roles & permissions.",
            "Use tabs Roles, Team members, and Permissions.",
            "Open a role card. Workspace owner is protected.",
        ],
        "None.",
        "Payroll approval is separate: “Only this person can approve salary payments.” “Roles do not grant it.”",
        "The catalogue shows People operations, Payroll manager, and custom roles. Finance admin is hidden from the Roles grid but appears on Team members.",
        "Role detail lists members and permissions.",
        "/roles and /roles/[id].",
        "Permissions are displayed and editable, but they do not restrict other modules in this prototype.",
        "Partial",
    ),
    uc(
        "UC-ROLE-02",
        "Create or edit a role",
        "Administrator",
        "Define a custom role and its workspace permissions.",
        "Roles page is open.",
        "Roles → Create role → /roles/new. Edit: /roles/[id]/edit",
        "Role name required. Description optional. At least one permission or permission set.",
        [
            "Enter the role name.",
            "Optionally add a description and permission sets.",
            "Set View access and Additional access for each area. Additional access turns view on.",
            "Save.",
        ],
        "“Add a unique role name and select at least one permission to save.” Store requires a unique name of at least 2 characters.",
        "Permission sets cannot grant payroll approval.",
        "The role appears on the Roles tab.",
        "Open the role to see members and permissions.",
        "/roles/[id].",
        "Duplicate name is rejected. Owner role cannot be edited.",
    ),
    uc(
        "UC-ROLE-03",
        "Invite, manage, or remove a team member",
        "Administrator",
        "Give an onboarded employee portal access, change the role, or remove access.",
        "The person is an onboarded employee, not merely Invited. Workspace owner cannot be assigned.",
        "Roles → Team members → Invite member. Manage from the row action.",
        "Work email or name search, and a role other than workspace owner. Assignable roles exclude owner and finance.",
        [
            "Select Invite member.",
            "Search by name or email. Only onboarded employees appear.",
            "Choose the role and send.",
            "To change access, open Manage, choose the new role, and save.",
            "To remove access, open Remove access and confirm.",
            "For a pending invitation, resend or cancel from Manage.",
        ],
        "No match: “Choose an onboarded employee from your company.” Empty email is shown as “Enter a work email to send the invitation.” Owner role: “Choose a role other than the workspace owner.” Duplicate: “This email already has access or a pending invitation.”",
        "None.",
        "Toast “Invitation sent.” The member appears as Invited or Active.",
        "Team members table shows the person and role.",
        "/roles?tab=team.",
        "Invitations are not blocked on bank verification. Removing the last member of a custom role is required before that role can be deleted.",
    ),
    uc(
        "UC-ROLE-04",
        "Change the payroll approver",
        "Designed: workspace owner only. The current UI does not enforce that restriction.",
        "Name the only person who can approve salary payments.",
        "Team includes Shai Hulud and Bola Adebayo.",
        "Roles → Change approver. Payment settings → Sole payroll approver → Change.",
        "Shai Hulud or Bola Adebayo.",
        [
            "Select Change approver.",
            "Choose the other eligible person.",
            "Confirm.",
        ],
        "If the team is owner-only, invite an administrator before reassigning.",
        "This is the approval assignment for salary payments.",
        "Toast “[Name] is now the payroll approver.” Unapproved runs use the new approver. Previous approvals stay in place.",
        "The approver band on /roles shows the new name.",
        "/roles and /settings/payroll/payments.",
        "Any current session can complete this in the prototype.",
        "Partial",
    ),
    uc(
        "UC-ROLE-05",
        "Create or edit a permission set",
        "Administrator",
        "Bundle reusable actions and attach them to roles.",
        "Roles → Permissions is open.",
        "Create permission set → /roles/permissions/new. Edit → /roles/permissions/reporting",
        "Set name and at least one action.",
        [
            "Enter the set name.",
            "Select actions.",
            "Save.",
        ],
        "Name and at least one action are required. Store create requires a unique name of at least 3 characters.",
        "Permission sets cannot grant payroll approval.",
        "The set appears on the Permissions tab.",
        "Open the set to review actions.",
        "/roles?tab=permissions.",
        "The seed set Payroll reporting is not assigned to a role by default.",
    ),
    uc(
        "UC-ROLE-06",
        "Delete a custom role or export roles",
        "Administrator",
        "Remove an unused custom role, or download roles and team data.",
        "The role has no members or pending invitations. Owner cannot be deleted.",
        "Role detail → Delete role. Export from the Roles page.",
        "Export data Roles or Team members, CSV or Excel.",
        [
            "Open the role.",
            "If members remain, reassign or remove them first.",
            "Select Delete role and confirm.",
            "Or open Export, choose the data and format, and download.",
        ],
        "Store: “The role must have no members or pending invitations.”",
        "None.",
        "The role disappears from the catalogue, or the export file downloads.",
        "Roles tab no longer lists the deleted role.",
        "/roles.",
        "Delete is blocked while members remain.",
    ),
]

# --- Settings, integrations, help ---
CASES += [
    uc(
        "UC-SET-01",
        "Update profile, sign-in email, or password",
        "Signed-in administrator",
        "Keep the administrator account details current.",
        "Portal is open.",
        "Sidebar → Account Settings → Profile & security → /settings. Also sidebar footer → Profile & security.",
        "Display name of at least 2 characters. Email change uses password, verification code, current inbox, and new inbox steps.",
        [
            "Open Profile & security.",
            "Select Edit profile, change the display name, and save.",
            "To change email, select Change email and complete the designed modal sequence.",
            "To reset the password, select Reset password and send the link to the sign-in email.",
        ],
        "Invalid email: “Enter a valid sign-in email.”",
        "None.",
        "Toast “Profile updated.” or “Sign-in email updated. A confirmation was sent.”",
        "The profile card shows the new name or email. Audit log can show Sign-in email changed when the email is the designed updated value.",
        "/settings and /settings/audit.",
        "Email and password changes are session UI. No real confirmation email is sent.",
        "Partial",
    ),
    uc(
        "UC-SET-02",
        "Edit organisation details after setup",
        "Administrator",
        "Update legal name, display name, country, and contact email.",
        "Organisation exists.",
        "Account Settings → Organisation → Edit organisation → /settings/organisation/edit",
        "Required fields marked *. Time zone remains Africa/Lagos · WAT. Logo PNG/JPG up to 5 MB.",
        [
            "Open Organisation.",
            "Select Edit organisation.",
            "Update the fields and save.",
        ],
        "“Fields marked * are required.” “Use a PNG or JPG up to 5 MB.”",
        "None.",
        "Toast “Organization details saved.”",
        "Organisation page shows the new details.",
        "/settings/organisation.",
        "Logo is not stored as an image.",
        "Partial",
    ),
    uc(
        "UC-SET-03",
        "Edit the payroll schedule and add an exception",
        "Administrator",
        "Change frequency, payday, cut-off, or a one-period exception.",
        "A schedule exists.",
        "Account Settings → Payroll schedule → /settings/payroll → Edit schedule → /settings/payroll/edit",
        "Frequency and the dates or menus for that frequency. Monthly exception needs payday and cut-off.",
        [
            "Open Payroll schedule.",
            "Select Edit schedule, change the frequency or dates, and save.",
            "For a monthly exception, open Add monthly exception, set the dates, and save.",
        ],
        "Monthly: “Set the earning period, payday, and withdrawal cut-off.” Exception validation remains the designed monthly rule.",
        "None.",
        "The current cycle card shows the new cut-off and payday.",
        "/settings/payroll.",
        "Payroll schedule.",
        "Exceptions last for the session only.",
    ),
    uc(
        "UC-SET-04",
        "Change email notification preferences",
        "Administrator",
        "Choose which optional alerts go to the sign-in email.",
        "Settings is open.",
        "Account Settings → Notifications → /settings/notifications",
        "Toggles: Payroll deadlines, Funding & payouts, Earnings delivery, Employee setup.",
        [
            "Open Notifications.",
            "Turn optional alerts on or off.",
        ],
        "None.",
        "None.",
        "Toast “Notification preferences saved.” or “Optional alerts are off. Security notices still send.”",
        "The toggles show the new combination for this page visit.",
        "This page only. Preferences are not stored in the portal store.",
        "A refresh restores the default toggles.",
        "Partial",
    ),
    uc(
        "UC-SET-05",
        "Review the audit log",
        "Administrator",
        "Inspect recorded workspace events.",
        "Settings → Organisation is open.",
        "Organisation → Audit log → /settings/audit. Open a row for /settings/audit/[id]",
        "Optional filters: action, administrator, date.",
        [
            "Open the audit log.",
            "Filter by action, administrator, or date.",
            "Open an event to see administrator, resource, time, and summary.",
        ],
        "None.",
        "None.",
        "The designed events are listed. Default rows include role assignment, export snapshot, and employment status.",
        "The detail page shows Recorded.",
        "/settings/audit.",
        "The log is static. Most portal actions do not append new events.",
        "Partial",
    ),
    uc(
        "UC-INT-01",
        "Connect, configure, or disconnect an earnings source",
        "Administrator",
        "Bring payroll earnings into Wageet through API, SFTP, or spreadsheet upload.",
        "Integrations catalogue is open. Default: Payroll API Connected, SFTP Not connected, spreadsheet On demand.",
        "Sidebar → Integrations → /integrations. Add integration → /integrations/add",
        "API: https endpoint, access token of at least 4 characters, employee group, expected delivery. SFTP: equivalent credential and schedule.",
        [
            "Open the source card.",
            "Select Connect or Edit connection.",
            "Enter the endpoint and credential, then Test and save.",
            "To stop future deliveries, open Disconnect and confirm Disconnect source.",
        ],
        "API save requires an https endpoint and a token of at least 4 characters. A token containing 3271 is rejected. SFTP rejects a credential containing 2A19.",
        "None.",
        "Toast “Payroll API connection saved.” or the SFTP equivalent. Disconnect stops future deliveries.",
        "The catalogue card shows Connected or Not connected.",
        "/integrations/api, /integrations/sftp, /integrations/deliveries.",
        "Spreadsheet upload routes to /work-records/upload. Connection tests are local rules, not live network calls.",
        "Partial",
    ),
    uc(
        "UC-INT-02",
        "Rotate an API key or configure a webhook",
        "Administrator",
        "Replace the payroll API key or set the earnings webhook.",
        "Payroll API is connected.",
        "Integrations → Payroll API → API keys & webhooks → /integrations/api/keys. Webhook → /integrations/api/webhook",
        "Webhook HTTPS endpoint and at least one event: Snapshot frozen or Export completed.",
        [
            "Open API keys.",
            "Select Rotate key and copy the revealed key. It is shown once.",
            "Open Configure webhook, enter the HTTPS endpoint, choose events, and save.",
        ],
        "Webhook endpoint must be HTTPS and long enough; at least one event is required.",
        "None.",
        "The new key is displayed once. The webhook summary updates.",
        "Keys page shows the masked key. Audit seed includes API key rotated and Webhook updated, but a new rotation does not add a live audit row.",
        "/integrations/api/keys and /integrations/api/webhook.",
        "The signing secret is static demo text.",
        "Partial",
    ),
    uc(
        "UC-INT-03",
        "Review deliveries and retry a failed delivery",
        "Administrator",
        "Inspect earnings deliveries and retry a failed payroll API delivery.",
        "Delivery history exists. Seed deliveries d1–d4.",
        "Integrations → Delivery history → /integrations/deliveries. Failed retry: /integrations/deliveries/d3/retry",
        "Retry token of at least 4 characters.",
        [
            "Open Delivery history.",
            "Open a delivery. d1 can show held records and link to /work-records/held.",
            "For the failed delivery, select Update token and retry.",
            "Enter a token and retry.",
        ],
        "Token shorter than 4 characters is rejected. Token containing 3271 is rejected.",
        "None.",
        "A successful retry opens the recovered delivery.",
        "Delivery history shows the recovered row.",
        "/integrations/deliveries and /integrations/deliveries/d4.",
        "Retry is a local demo. Held-row counts follow the attention list.",
        "Partial",
    ),
    uc(
        "UC-HELP-01",
        "Find help or contact support",
        "Administrator",
        "Read product guidance or open a support request.",
        "Portal is open.",
        "Sidebar → Help & Support → /help. Contact support → /help/new. Requests → /help/requests",
        "Topic, Subject, and What happened? are required.",
        [
            "Open Help centre and expand a topic, or select Contact support.",
            "Choose a topic, enter subject and description, and Send request.",
            "Open the request to add a reply. If it is Resolved, Reopen request is available.",
        ],
        "“Choose a topic.” “Enter a subject.” “Describe what happened.” Empty reply: “Write a reply before sending.”",
        "None.",
        "A request ID such as WGT-1041 is created. Banner: “Request sent. You can follow up here.”",
        "My support requests lists the new request.",
        "/help/requests and /help/[id].",
        "Unknown request: “That request was not found.” Support is in-memory only.",
        "Partial",
    ),
    uc(
        "UC-WS-01",
        "Switch workspace or collapse the sidebar",
        "Administrator",
        "Change the visible workspace name or collapse navigation.",
        "Portal shell is open.",
        "Sidebar workspace picker, or Collapse sidebar",
        "Workspace choice: Acme Foods Ltd or Northwind Retail.",
        [
            "Open the workspace picker and choose the other workspace.",
            "Or collapse and expand the sidebar.",
        ],
        "None.",
        "None.",
        "The workspace name changes and a toast appears. Demo records stay the Acme seed.",
        "The sidebar header shows the selected name.",
        "None.",
        "Workspace switch does not load a second organisation’s data.",
        "Partial",
    ),
]


def render_case(item):
    steps = "".join(f"<li>{escape(step)}</li>" for step in item["steps"])
    rows = [
        ("Use Case ID", item["id"]),
        ("Use Case Name", item["name"]),
        ("Implementation status", item["status"]),
        ("User Role", item["role"]),
        ("Description", item["description"]),
        ("Preconditions", item["preconditions"]),
        ("Navigation Path", item["navigation"]),
        ("Required Inputs", item["inputs"]),
        ("Execution Steps", f"<ol>{steps}</ol>"),
        ("Validation Rules", item["validation"]),
        ("Approval Requirements", item["approval"]),
        ("Expected Outcome", item["outcome"]),
        ("Verification", item["verification"]),
        ("Related Records", item["records"]),
        ("Exception Scenarios", item["exceptions"]),
    ]
    body = "".join(
        f"<tr><th>{escape(label)}</th><td>{value if label == 'Execution Steps' else escape(value)}</td></tr>"
        for label, value in rows
    )
    return f'<section class="usecase" id="{escape(item["id"])}"><h3>{escape(item["id"])} · {escape(item["name"])}</h3><table>{body}</table></section>'


def toc():
    items = "".join(f'<li><a href="#{escape(item["id"])}">{escape(item["id"])} {escape(item["name"])}</a> <span class="status">{escape(item["status"])}</span></li>' for item in CASES)
    return f"<ol class='toc'>{items}</ol>"


HTML = f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Wageet Employer Portal — Use Case and End-to-End Workflow Manual</title>
  <style>
    @page {{ size: A4; margin: 16mm 14mm 18mm; }}
    * {{ box-sizing: border-box; }}
    body {{ font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; color: #162e25; font-size: 10.5pt; line-height: 1.45; margin: 0; }}
    h1 {{ font-size: 24pt; margin: 0 0 8px; }}
    h2 {{ font-size: 15pt; margin: 28px 0 10px; border-bottom: 2px solid #0f2a1f; padding-bottom: 4px; page-break-after: avoid; }}
    h3 {{ font-size: 12pt; margin: 18px 0 8px; page-break-after: avoid; }}
    p, li {{ orphans: 3; widows: 3; }}
    .cover {{ page-break-after: always; padding-top: 28mm; }}
    .muted {{ color: #53675e; }}
    .note {{ background: #f4f7f4; border-left: 4px solid #0f2a1f; padding: 10px 12px; margin: 12px 0; }}
    .warn {{ background: #fff6e8; border-left: 4px solid #9a6700; padding: 10px 12px; margin: 12px 0; }}
    table {{ width: 100%; border-collapse: collapse; margin: 8px 0 16px; page-break-inside: avoid; }}
    th, td {{ border: 1px solid #dfe5df; vertical-align: top; padding: 6px 8px; text-align: left; }}
    th {{ width: 28%; background: #f4f7f4; font-weight: 600; }}
    .usecase {{ page-break-inside: avoid; margin-bottom: 14px; }}
    .toc {{ columns: 2; column-gap: 24px; padding-left: 18px; }}
    .toc li {{ break-inside: avoid; margin: 0 0 4px; }}
    .status {{ color: #53675e; font-size: 9pt; }}
    .flow {{ display: flex; flex-wrap: wrap; gap: 6px; margin: 10px 0 16px; }}
    .flow span {{ border: 1px solid #0f2a1f; border-radius: 6px; padding: 4px 8px; background: #f8f8f8; }}
    .flow b {{ color: #0f2a1f; }}
    a {{ color: #0f2a1f; }}
    ul, ol {{ margin-top: 4px; }}
  </style>
</head>
<body>
  <section class="cover">
    <p class="muted">Wageet Employer Portal · Operational manual</p>
    <h1>Use Case and End-to-End Workflow Documentation</h1>
    <p>This manual describes how an employer administrator completes work in the Wageet Employer Portal. Every use case is grounded in the current application screens, routes, field labels, and validation messages.</p>
    <div class="warn"><strong>Prototype notice.</strong> This application is a client-side demonstration. Data lives in browser memory and resets on a full refresh. Sign-in does not create a server session. Role permissions are configured on screen but are not enforced on other modules. Several uploads, bank checks, and payment confirmations are designed simulations. The manual marks those flows Partial.</div>
    <p><strong>Workspace in the demo:</strong> Acme Foods Ltd<br />
    <strong>Signed-in administrator:</strong> Shai Hulud · Shai.hulud@gmail.com<br />
    <strong>Currency and time:</strong> NGN · Africa/Lagos · WAT<br />
    <strong>Current cycle:</strong> 1–30 November 2026 · withdrawal cut-off 28 Nov · 23:59 WAT · payday 30 Nov 2026<br />
    <strong>Application URL used for this manual:</strong> http://localhost:3010</p>
    <p class="muted">Document date: 29 December 2026. Use cases: {len(CASES)}.</p>
  </section>

  <h2>1. How to use this manual</h2>
  <p>Start with the navigation map, then open the use case for the job you need to finish. Each use case uses the same fields: identifier, role, preconditions, navigation, inputs, numbered steps, validation, approval, outcome, verification, related records, and exceptions.</p>
  <p>Status meanings:</p>
  <ul>
    <li><strong>Implemented:</strong> the screen, action, and in-session result exist.</li>
    <li><strong>Partial:</strong> the screen exists, but confirmation, persistence, parsing, permission enforcement, or a later ledger update is incomplete.</li>
    <li><strong>Unavailable:</strong> the capability is not in this application. Those items are listed in section 12 rather than written as fake procedures.</li>
  </ul>

  <h2>2. Application map and navigation</h2>
  <p>After the portal opens, use the left sidebar.</p>
  <table>
    <tr><th>Menu</th><th>Path</th><th>What it is for</th></tr>
    <tr><td>Get Started</td><td>/get-started</td><td>Eight-step workplace setup</td></tr>
    <tr><td>Dashboard</td><td>/dashboard</td><td>Cycle overview, funding, attention</td></tr>
    <tr><td>Employees → Add New / All employees</td><td>/employees?invite=1 · /employees</td><td>Invite and manage employees</td></tr>
    <tr><td>Work Records → Add New / All Work records</td><td>/work-records/all?add=1 · /work-records/all</td><td>Confirm and correct earnings</td></tr>
    <tr><td>Integrations</td><td>/integrations</td><td>Earnings sources, deductions, deliveries</td></tr>
    <tr><td>Payroll</td><td>/payroll</td><td>Payroll runs and close</td></tr>
    <tr><td>Transactions → Salary payments</td><td>/transactions/salaries</td><td>Payday salary tracking</td></tr>
    <tr><td>Transactions → Employee withdrawals</td><td>/transactions</td><td>Withdrawal and funding ledger</td></tr>
    <tr><td>Access Policy</td><td>/access-policy</td><td>Withdrawal eligibility and limits</td></tr>
    <tr><td>Roles &amp; Permission</td><td>/roles</td><td>Administrators, roles, approver</td></tr>
    <tr><td>Account Settings</td><td>/settings</td><td>Profile, organisation, payroll, notifications, audit</td></tr>
    <tr><td>Help &amp; Support</td><td>/help</td><td>Help centre and support requests</td></tr>
  </table>
  <p>Settings sub-navigation: Profile &amp; security, Organisation, Payroll schedule, Notifications. Audit log is opened from Organisation. Sign in pages are /sign-in, /sign-in/verify, /forgot-password, /forgot-password/sent, and /reset-password.</p>

  <h2>3. User roles and permissions</h2>
  <p>The signed-in demo user is always Shai Hulud, Workspace owner. The Roles module defines these roles:</p>
  <table>
    <tr><th>Role</th><th>Designed purpose</th><th>Seed member</th></tr>
    <tr><td>Workspace owner</td><td>Full access, including administrator access and security</td><td>Shai Hulud</td></tr>
    <tr><td>People operations</td><td>Invite employees, manage details, keep work records up to date</td><td>Ngozi Eze</td></tr>
    <tr><td>Payroll manager</td><td>Confirm earnings and reconcile payroll records and transactions</td><td>Mariam Bello</td></tr>
    <tr><td>Finance admin</td><td>Review funding, payroll cycles and transactions. Hidden from the Roles grid, visible on Team members</td><td>Bola Adebayo</td></tr>
    <tr><td>Accountant</td><td>Transactions view and export. Appears in the pending-invitation demo</td><td>Kelechi Okafor when that demo state is used</td></tr>
  </table>
  <p>Permission areas are Employees, Work records, Funding, Transactions, Access policy, Payroll, Integrations, and Team access. Each area has View access and Additional access.</p>
  <div class="warn"><strong>Enforcement gap.</strong> These permissions are not checked when opening Employees, Payroll, Settings, or other modules. Any person who can open the portal can use the screens. The only approval rule that changes a button is salary approval: if the profile name matches the named approver, the close screen shows Approve and schedule; otherwise it shows Send for approval.</div>
  <p>Designed restrictions that the screens do state:</p>
  <ul>
    <li>Only the named payroll approver can approve salary payments. Roles do not grant approval.</li>
    <li>Only the workspace owner is described as able to reassign approval.</li>
    <li>Workspace owner cannot be assigned through Invite member and cannot be edited or deleted.</li>
    <li>Invite member accepts onboarded employees only.</li>
    <li>A custom role can be deleted only when it has no members or pending invitations.</li>
  </ul>

  <h2>4. Cross-cutting rules</h2>
  <ul>
    <li>Employee directory IDs stay EMP001, EMP002, and so on. Salary and some transaction rows use Wageet IDs such as ACM-0018 and payroll IDs such as EMP-0042.</li>
    <li>Work-record rows show Ngozi as EMP004 and Fatima as EMP005, which differs from the employee directory.</li>
    <li>Default access policy: 60% of confirmed earnings, 30 days tenure, ₦40,000 per transaction, ₦60,000 per day, ₦300,000 per cycle, ₦1,000 minimum, 3 withdrawals per cycle. Wageet maximum is 70%.</li>
    <li>Default funding balance is ₦50,000. A seed top-up WGT-FD-061 for ₦50,000 already exists.</li>
    <li>I’ve made the transfer is not bank confirmation.</li>
    <li>A full page refresh restores seed data. Session changes are not a permanent ledger.</li>
  </ul>

  <h2>5. Salary payment — complete end-to-end workflow</h2>
  <p>Salary payment is not one button. The portal supports two payday models. Complete the shared preparation first, then follow the model that matches who pays.</p>
  <h3>5.1 Shared preparation</h3>
  <div class="flow">
    <span>Sign in</span><b>→</b>
    <span>Organisation</span><b>→</b>
    <span>Payroll cycle</span><b>→</b>
    <span>Access policy</span><b>→</b>
    <span>Employees and banks</span><b>→</b>
    <span>Work records</span><b>→</b>
    <span>Fund balance</span><b>→</b>
    <span>Withdrawals during cycle</span><b>→</b>
    <span>Cut-off</span>
  </div>
  <ol>
    <li>Sign in at /sign-in and verify at /sign-in/verify. See UC-AUTH-01 and UC-AUTH-02.</li>
    <li>Save organisation details. See UC-GS-02 or UC-SET-02.</li>
    <li>Set the payroll cycle, cut-off, and payday. See UC-GS-03 or UC-SET-03. Monthly default: cut-off 28 Nov 23:59 WAT, payday 30 Nov 2026.</li>
    <li>Set access policy limits. See UC-GS-04 or UC-POL-02. Employees cannot withdraw more than the lowest remaining limit.</li>
    <li>Invite employees and verify receiving accounts. See UC-EMP-02, UC-EMP-05, UC-GS-05, UC-GS-06. Missing bank details block that employee’s withdrawal in the preview.</li>
    <li>Confirm earnings through work records, salary accrual, payroll sync, or spreadsheet upload. See UC-WR-02 to UC-WR-06.</li>
    <li>Fund the Wageet balance so withdrawals can be paid. See UC-GS-08. Dashboard Add funds is incomplete because it does not credit the balance.</li>
    <li>Employees withdraw in the employee app. Administrators monitor /transactions. Failed payouts do not count toward payroll.</li>
    <li>After cut-off, open Payroll. The next steps depend on who pays.</li>
  </ol>
  <h3>5.2 If the organisation pays salaries</h3>
  <div class="flow">
    <span>Payroll ready</span><b>→</b>
    <span>Send or download deductions</span><b>→</b>
    <span>Organisation payroll</span><b>→</b>
    <span>Upload or receive report</span><b>→</b>
    <span>Reconcile</span><b>→</b>
    <span>Organisation pays remaining salaries outside Wageet</span>
  </div>
  <p>Follow UC-PAY-01 and UC-PAY-03. Wageet’s job on this path is to report settled early withdrawals so the organisation does not pay those amounts twice. After reconciliation, remaining salaries are paid in the organisation payroll system, not on /transactions/salaries.</p>
  <h3>5.3 If Wageet pays salaries</h3>
  <div class="flow">
    <span>Enable Wageet pay</span><b>→</b>
    <span>Import take-home or final amounts</span><b>→</b>
    <span>Clear ID, bank, funding blockers</span><b>→</b>
    <span>Approver schedules payment</span><b>→</b>
    <span>Track / retry</span><b>→</b>
    <span>Receipt and history</span>
  </div>
  <ol>
    <li>Enable Wageet salary payments and choose API or file. See UC-PAY-02.</li>
    <li>Confirm the sole payroll approver on /roles. See UC-ROLE-04.</li>
    <li>Open payroll close. Import or sync amounts. Demo totals: take-home ₦555,000, already withdrawn ₦90,000, due ₦465,000.</li>
    <li>Clear blockers. If the balance is short, add funds. The designed funding-gap shortfall is ₦55,000.</li>
    <li>The approver selects Approve and schedule. Another administrator can only Send for approval.</li>
    <li>Track payments on /transactions/salaries?view=tracking. Retry a failed payment if needed. See UC-PAY-05 and UC-PAY-07.</li>
    <li>Open receipts and cycle history. Itemised payslips, tax filings, and employee payment notifications are not in this portal.</li>
  </ol>
  <h3>5.4 What this portal does not do in a salary run</h3>
  <ul>
    <li>It does not calculate PAYE, pension, or other statutory deductions. Copy states that the organisation calculates those amounts.</li>
    <li>It does not generate payslips. Salary receipt is a payment summary only.</li>
    <li>It does not automatically move scheduled salaries to processing on payday.</li>
    <li>It does not provide a reject-approval action.</li>
    <li>It does not reverse a completed salary payment.</li>
  </ul>

  <h2>6. Other end-to-end business processes</h2>
  <h3>6.1 Earned wage access during the cycle</h3>
  <div class="flow">
    <span>Policy and funding ready</span><b>→</b>
    <span>Employee eligible</span><b>→</b>
    <span>Withdrawal requested</span><b>→</b>
    <span>Successful / Pending / Failed</span><b>→</b>
    <span>Payroll deduction later</span>
  </div>
  <p>Administrators do not initiate the employee withdrawal. They configure policy, banks, earnings, and funding, then monitor the ledger. A failed withdrawal can be sent for review. See UC-POL-01, UC-TX-01, and UC-TX-02.</p>
  <h3>6.2 Employee onboarding</h3>
  <div class="flow">
    <span>Invite</span><b>→</b>
    <span>Invitation pending</span><b>→</b>
    <span>Bank verification</span><b>→</b>
    <span>Active employee</span><b>→</b>
    <span>Optional portal role</span>
  </div>
  <p>Invite from Employees or Get Started. Bank verification is separate and does not block the invitation. Portal access is a second invitation from Roles, and only onboarded employees can receive it.</p>
  <h3>6.3 Earnings confirmation</h3>
  <div class="flow">
    <span>Choose source</span><b>→</b>
    <span>Upload, sync, or accrue</span><b>→</b>
    <span>Review errors</span><b>→</b>
    <span>Post confirmed records</span><b>→</b>
    <span>Resolve held items</span>
  </div>
  <h3>6.4 Funding</h3>
  <div class="flow">
    <span>Enter amount</span><b>→</b>
    <span>One-time Titan Trust account</span><b>→</b>
    <span>I’ve made the transfer</span><b>→</b>
    <span>Confirming</span><b>→</b>
    <span>Bank confirmed</span>
  </div>
  <p>Use Get Started funding when the balance must actually increase in this prototype. Dashboard Add funds stops at confirming and does not credit the balance.</p>

  <h2>7. Exception handling used across modules</h2>
  <table>
    <tr><th>Scenario</th><th>How the application behaves</th><th>What the user should do</th></tr>
    <tr><td>Missing or invalid information</td><td>The form stays open and shows the quoted validation message.</td><td>Correct the field and submit again.</td></tr>
    <tr><td>Insufficient balance</td><td>Wageet salary close can show a funding-gap state. Withdrawals depend on funded balance and confirmed earnings.</td><td>Open /dashboard/add-funds or /get-started/funding. Prefer Get Started funding if the balance must increase in this prototype.</td></tr>
    <tr><td>Unauthorised access</td><td>No route guard or role check is implemented.</td><td>Treat this as a prototype gap. Do not assume a People operations user is blocked from Payroll.</td></tr>
    <tr><td>Rejected approval</td><td>There is no reject button. A non-approver can Send for approval. A scheduled run can be cancelled.</td><td>Wait for the named approver, or cancel a schedule that should not proceed.</td></tr>
    <tr><td>Duplicate submission</td><td>Duplicate employee email, duplicate team invite, and locked payroll deductions are blocked with messages.</td><td>Use the existing record. Do not send deductions twice after the cycle is locked.</td></tr>
    <tr><td>Network or system failure</td><td>Most screens have no live network call. Policy save has a designed Retry save state. Delivery retry is a local token check.</td><td>Retry the designed action. Refreshing the page restores seed data.</td></tr>
    <tr><td>Pending transaction</td><td>Withdrawals can be Pending. Funding can be confirming. Salary payments can be scheduled or processing.</td><td>Open the detail or tracking screen. Do not treat I’ve made the transfer as confirmation.</td></tr>
    <tr><td>Failed transaction</td><td>Failed withdrawals stay on the ledger with ₦0 payroll impact. Failed salary rows can be retried.</td><td>Request a payout review or retry the salary payment.</td></tr>
    <tr><td>Cancellation or reversal</td><td>Scheduled policy and scheduled salaries can be cancelled. Reversed withdrawals exist as historical ledger rows.</td><td>Use the cancel action on the scheduled screen. There is no administrator control to reverse a successful payout.</td></tr>
    <tr><td>Edit existing record</td><td>Employees, records, policy, organisation, roles, and schedule can be edited.</td><td>Open the record, change the fields, and save.</td></tr>
    <tr><td>Deactivate</td><td>Employees can be made Inactive and later restored. Team members can lose portal access. Custom roles can be deleted when unused.</td><td>Use End access, Remove access, or Delete role. Employees are not deleted.</td></tr>
  </table>

  <h2>8. Use case catalogue</h2>
  {toc()}

  <h2>9. Use cases</h2>
  {''.join(render_case(item) for item in CASES)}

  <h2>10. Module dependencies</h2>
  <table>
    <tr><th>Process</th><th>Depends on</th></tr>
    <tr><td>Employee withdrawal</td><td>Access policy, confirmed earnings, verified bank account, funded balance, open withdrawal window</td></tr>
    <tr><td>Organisation payroll close</td><td>Closed withdrawals, deduction delivery method, employee payroll ID match</td></tr>
    <tr><td>Wageet salary payment</td><td>Wageet payer enabled, imported amounts, matched IDs, verified banks, sufficient balance, named approver</td></tr>
    <tr><td>Portal administrator invite</td><td>Onboarded employee record and a non-owner role</td></tr>
    <tr><td>Access policy preview</td><td>Saved policy and example employee bank state</td></tr>
    <tr><td>Get Started completion</td><td>All eight checklist flags, including fundingPhase done</td></tr>
  </table>

  <h2>11. Verification checklist after a major process</h2>
  <ul>
    <li>Setup: /get-started shows Your workplace is ready.</li>
    <li>Employee invite: /employees?view=invited shows the new row.</li>
    <li>Work records: /work-records/all shows Confirmed or Corrected rows.</li>
    <li>Policy: /access-policy shows current rules; scheduled changes appear on the Scheduled policy tab.</li>
    <li>Funding: dashboard balance increases only after completeFunding. Funding history may still show only the seed top-up.</li>
    <li>Organisation close: /dashboard/payroll-close shows Matched.</li>
    <li>Wageet salaries: /payroll shows Scheduled, then tracking statuses on /transactions/salaries.</li>
    <li>Support: /help/requests shows the new request ID.</li>
    <li>Audit: /settings/audit shows the static designed events, not a live trail of every action.</li>
  </ul>

  <h2>12. Unavailable or incomplete capabilities</h2>
  <p>These items were requested as typical business operations. They are not available as complete workflows in this application:</p>
  <ul>
    <li>Self-service organisation registration. New administrators are told to use an invitation link; no registration form exists.</li>
    <li>Real authentication, OTP delivery, password storage, and route protection.</li>
    <li>Enforced role-based access control.</li>
    <li>Department and team management as a standalone module. Department is only an employee field.</li>
    <li>Tax, pension, allowance, and statutory filing.</li>
    <li>Payslip generation and employee payment notifications.</li>
    <li>Live bank confirmation, NIP files, and automatic payday processing.</li>
    <li>Rejecting a salary approval.</li>
    <li>Reversing a completed salary payment.</li>
    <li>Persistent audit logging of user actions.</li>
    <li>Persistent notification preferences and organisation logo storage.</li>
    <li>A second live workspace behind the workspace switcher.</li>
    <li>Parsing uploaded work-record or invitation files beyond the designed demo rules.</li>
    <li>Dashboard Add funds crediting the balance or writing a top-up row.</li>
  </ul>

  <h2>13. Route index</h2>
  <p>Sign-in: /sign-in, /sign-in/verify, /forgot-password, /forgot-password/sent, /reset-password. Home / redirects to /dashboard. Setup: /get-started and its organisation, payroll, employees, results, banks, records, and funding pages. Operations: /dashboard, /dashboard/add-funds, /dashboard/notifications, /dashboard/payroll-close, /employees, /employees/[id], /work-records and its upload, review, held, attention, salary, sync, manual, sources, and confirmed pages, /integrations and its API, SFTP, keys, webhook, deliveries, deductions, and salary-payments pages, /payroll, /transactions, /transactions/[id], /transactions/salaries, /access-policy, /access-policy/edit, /access-policy/preview, /roles and role or permission-set pages, /settings and its organisation, payroll, payments, notifications, and audit pages, /help, /help/new, /help/requests, /help/[id].</p>
  <p class="muted">End of manual. All navigation paths and messages above were taken from the Wageet Employer Portal source and designed screens.</p>
</body>
</html>
"""

OUT.write_text(HTML, encoding="utf-8")
print(f"Wrote {OUT} with {len(CASES)} use cases")


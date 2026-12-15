import type { OpsMapSpec } from '../templates';

export const FINANCE_MAP: OpsMapSpec = {
  id: 'core.ops-map.finance',
  name: 'Finance map',
  description: 'Eight finance areas with their processes, owners, tools and documents',
  goal: 'Financial goal',
  areas: [
    {
      key: 'accounting', name: 'Accounting', icon: 'Calculator', hue: 'blue',
      objective: 'Record every transaction and produce books you can trust.',
      processes: [
        { name: 'Bookkeeping', icon: 'BookOpen', purpose: 'Day-to-day recording and categorising of transactions.', columns: ['Sources', 'Routine', 'Checks'] },
        { name: 'Reconciliations', icon: 'ClipboardCheck', purpose: 'Bank, card and balance-sheet accounts matched to statements.', columns: ['Accounts', 'Frequency', 'Exceptions'] },
        { name: 'Month-end close', icon: 'CalendarClock', purpose: 'The steps and deadlines to close a period.', columns: ['Before close', 'Close day', 'Review'] },
        { name: 'Financial statements', icon: 'FileText', purpose: 'P&L, balance sheet and cash flow statement for each period.', columns: ['Reports', 'Audience', 'Schedule'] },
      ],
    },
    {
      key: 'planning', name: 'Financial planning', icon: 'LineChart', hue: 'purple',
      objective: 'Decide where the business is going and measure progress.',
      processes: [
        { name: 'Annual budget', icon: 'Calculator', purpose: 'How the budget is built, reviewed and approved.', columns: ['Inputs', 'Build', 'Approval'] },
        { name: 'Rolling forecast', icon: 'TrendingUp', purpose: 'How often the outlook is updated and from which inputs.', columns: ['Drivers', 'Cadence', 'Outputs'] },
        { name: 'KPIs and variance review', icon: 'Gauge', purpose: 'Which numbers are tracked and how gaps are explained.', columns: ['KPIs', 'Review meeting', 'Actions'] },
        { name: 'Scenario planning', icon: 'Layers', purpose: 'Best, base and worst cases and what triggers each plan.', columns: ['Best case', 'Base case', 'Worst case'] },
      ],
    },
    {
      key: 'capital-structure', name: 'Capital structure', icon: 'Landmark', hue: 'teal',
      objective: 'Fund the business with the right mix of owners, investors and lenders.',
      processes: [
        { name: 'Ownership and cap table', icon: 'ChartPie', purpose: 'Who owns what, and how changes are recorded.', columns: ['Holders', 'Changes', 'Records'] },
        { name: 'Debt and credit lines', icon: 'CreditCard', purpose: 'Loans, facilities, covenants and repayment dates.', columns: ['Facilities', 'Covenants', 'Repayments'] },
        { name: 'Fundraising', icon: 'Rocket', purpose: 'When and how new capital is raised.', columns: ['Triggers', 'Preparation', 'Process'] },
        { name: 'Investor and lender reporting', icon: 'FileCheck2', purpose: 'What is reported, to whom, and how often.', columns: ['Recipients', 'Content', 'Schedule'] },
      ],
    },
    {
      key: 'revenue', name: 'Revenue and receivables', icon: 'Banknote', hue: 'green',
      objective: 'Turn sales into cash, on time.',
      processes: [
        { name: 'Pricing and contracts', icon: 'Scale', purpose: 'Who sets prices and terms, and where contracts live.', columns: ['Price list', 'Terms', 'Approval'] },
        { name: 'Invoicing', icon: 'Receipt', purpose: 'When and how customers are billed.', columns: ['Triggers', 'Content', 'Delivery'] },
        { name: 'Collections', icon: 'Coins', purpose: 'Reminders, escalation and bad-debt rules.', columns: ['Reminders', 'Escalation', 'Write-off'] },
        { name: 'Revenue recognition', icon: 'BookOpen', purpose: 'When revenue is booked, and the policy behind it.', columns: ['Policy', 'Timing', 'Evidence'] },
      ],
    },
    {
      key: 'expenses', name: 'Expenses and payables', icon: 'ShoppingCart', hue: 'red',
      objective: 'Control what the business spends and pay suppliers correctly.',
      processes: [
        { name: 'Spend approval', icon: 'ShieldCheck', purpose: 'Approval limits and who signs off on what.', columns: ['Limits', 'Approvers', 'Exceptions'] },
        { name: 'Vendors', icon: 'Truck', purpose: 'How suppliers are chosen, set up and reviewed.', columns: ['Selection', 'Onboarding', 'Review'] },
        { name: 'Bill payment', icon: 'Wallet', purpose: 'Payment runs, terms and checks before money leaves.', columns: ['Intake', 'Checks', 'Payment run'] },
        { name: 'Employee expenses', icon: 'CreditCard', purpose: 'Cards, receipts and reimbursements.', columns: ['Policy', 'Submission', 'Reimbursement'] },
      ],
    },
    {
      key: 'tax', name: 'Tax compliance', icon: 'FileCheck2', hue: 'amber',
      objective: 'Meet every tax obligation, on time, at the right amount.',
      processes: [
        { name: 'Tax calendar', icon: 'CalendarClock', purpose: 'Every filing and payment deadline in one place.', columns: ['Filings', 'Payments', 'Reminders'] },
        { name: 'Income tax', icon: 'Landmark', purpose: 'Provisions, instalments and the annual return.', columns: ['Provision', 'Instalments', 'Return'] },
        { name: 'Sales tax and VAT', icon: 'Receipt', purpose: 'Where the business collects tax and how it is filed.', columns: ['Registrations', 'Collection', 'Filing'] },
        { name: 'Payroll tax', icon: 'Users', purpose: 'Withholdings, remittances and year-end forms.', columns: ['Withholding', 'Remittance', 'Year end'] },
      ],
    },
    {
      key: 'cash', name: 'Cash management', icon: 'PiggyBank', hue: 'teal',
      objective: 'Always know how much cash there is and how much is coming.',
      processes: [
        { name: 'Bank accounts and access', icon: 'Lock', purpose: 'Accounts, signatories and who can move money.', columns: ['Accounts', 'Signatories', 'Controls'] },
        { name: 'Cash position', icon: 'Gauge', purpose: 'How and how often the daily or weekly balance is checked.', columns: ['Sources', 'Cadence', 'Alerts'] },
        { name: 'Cash flow forecast', icon: 'TrendingUp', purpose: 'The short-term forecast and how it is kept current.', columns: ['Inflows', 'Outflows', 'Shortfall plan'] },
        { name: 'Reserves', icon: 'PiggyBank', purpose: 'The minimum cash buffer and where surplus cash is held.', columns: ['Minimum', 'Placement', 'Review'] },
      ],
    },
    {
      key: 'allocation', name: 'Capital allocation', icon: 'Target', hue: 'purple',
      objective: 'Decide where each unit of profit or capital goes next.',
      processes: [
        { name: 'Investment criteria', icon: 'Scale', purpose: 'Hurdle rate, payback and the rules for saying yes.', columns: ['Thresholds', 'Risks', 'Exclusions'] },
        { name: 'Project approval', icon: 'ClipboardCheck', purpose: 'How large spends and new projects are proposed and approved.', columns: ['Proposal', 'Review', 'Decision'] },
        { name: 'Post-investment review', icon: 'Search', purpose: 'Did past investments deliver what was promised?', columns: ['Promised', 'Delivered', 'Lessons'] },
        { name: 'Distributions', icon: 'Coins', purpose: 'Dividends, buybacks or owner draws, and when.', columns: ['Policy', 'Timing', 'Approval'] },
      ],
    },
  ],
};

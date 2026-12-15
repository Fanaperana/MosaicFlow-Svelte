// Built-in canvas templates as plain data, so the app (Insert template) and an MCP server can share them.

import { paletteCard, paletteGroup, type PaletteName, type Side } from './builders';

/** A node of a template; positions are relative to the template's top-left, or to `parent`. */
export interface TemplateNodeSpec {
  key: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  data: Record<string, unknown>;
  /** Key of a group node in the same template that contains this node. */
  parent?: string;
}

export interface TemplateEdgeSpec {
  from: string;
  to: string;
  label?: string;
  fromSide?: Side;
  toSide?: Side;
}

export interface TemplateSpec {
  nodes: TemplateNodeSpec[];
  edges: TemplateEdgeSpec[];
}

interface FinanceSystem {
  key: string;
  name: string;
  palette: PaletteName;
  /** What the system is for, shown as the group description. */
  purpose: string;
  processes: { name: string; purpose: string }[];
}

// Standard areas of a company's finance function. Every prompt is left empty for the user to fill.
const FINANCE_SYSTEMS: FinanceSystem[] = [
  {
    key: 'accounting',
    name: 'Accounting',
    palette: 'blue',
    purpose: 'Record every transaction and produce books you can trust.',
    processes: [
      { name: 'Bookkeeping', purpose: 'Day-to-day recording and categorising of transactions.' },
      { name: 'Reconciliations', purpose: 'Bank, card and balance-sheet accounts matched to statements.' },
      { name: 'Month-end close', purpose: 'The steps and deadlines to close a period.' },
      { name: 'Financial statements', purpose: 'P&L, balance sheet and cash flow statement for each period.' },
    ],
  },
  {
    key: 'planning',
    name: 'Financial Planning',
    palette: 'violet',
    purpose: 'Decide where the business is going and measure progress.',
    processes: [
      { name: 'Annual budget', purpose: 'How the budget is built, reviewed and approved.' },
      { name: 'Rolling forecast', purpose: 'How often the outlook is updated and from which inputs.' },
      { name: 'KPIs and variance review', purpose: 'Which numbers are tracked and how gaps are explained.' },
      { name: 'Scenario planning', purpose: 'Best, base and worst cases and what triggers each plan.' },
    ],
  },
  {
    key: 'capital-structure',
    name: 'Capital Structure',
    palette: 'teal',
    purpose: 'How the business is funded: owners, investors and lenders.',
    processes: [
      { name: 'Ownership and cap table', purpose: 'Who owns what, and how changes are recorded.' },
      { name: 'Debt and credit lines', purpose: 'Loans, facilities, covenants and repayment dates.' },
      { name: 'Fundraising', purpose: 'When and how new capital is raised.' },
      { name: 'Investor and lender reporting', purpose: 'What is reported, to whom, and how often.' },
    ],
  },
  {
    key: 'revenue',
    name: 'Revenue & Receivables',
    palette: 'emerald',
    purpose: 'Turn sales into cash, on time.',
    processes: [
      { name: 'Pricing and contracts', purpose: 'Who sets prices and terms, and where contracts live.' },
      { name: 'Invoicing', purpose: 'When and how customers are billed.' },
      { name: 'Collections', purpose: 'Reminders, escalation and bad-debt rules.' },
      { name: 'Revenue recognition', purpose: 'When revenue is booked, and the policy behind it.' },
    ],
  },
  {
    key: 'expenses',
    name: 'Expenses & Payables',
    palette: 'rose',
    purpose: 'Control what the business spends and pay suppliers correctly.',
    processes: [
      { name: 'Spend approval', purpose: 'Approval limits and who signs off on what.' },
      { name: 'Vendors', purpose: 'How suppliers are chosen, set up and reviewed.' },
      { name: 'Bill payment', purpose: 'Payment runs, terms and checks before money leaves.' },
      { name: 'Employee expenses', purpose: 'Cards, receipts and reimbursements.' },
    ],
  },
  {
    key: 'tax',
    name: 'Tax Compliance',
    palette: 'amber',
    purpose: 'Meet every tax obligation, on time, at the right amount.',
    processes: [
      { name: 'Tax calendar', purpose: 'Every filing and payment deadline in one place.' },
      { name: 'Income tax', purpose: 'Provisions, instalments and the annual return.' },
      { name: 'Sales tax / VAT', purpose: 'Where the business collects tax and how it is filed.' },
      { name: 'Payroll tax', purpose: 'Withholdings, remittances and year-end forms.' },
    ],
  },
  {
    key: 'cash',
    name: 'Cash Management',
    palette: 'blue',
    purpose: 'Always know how much cash there is and how much is coming.',
    processes: [
      { name: 'Bank accounts and access', purpose: 'Accounts, signatories and who can move money.' },
      { name: 'Cash position', purpose: 'How and how often the daily or weekly balance is checked.' },
      { name: 'Cash flow forecast', purpose: 'The short-term forecast and how it is kept current.' },
      { name: 'Reserves', purpose: 'The minimum cash buffer and where surplus cash is held.' },
    ],
  },
  {
    key: 'allocation',
    name: 'Capital Allocation',
    palette: 'violet',
    purpose: 'Decide where each dollar of profit or capital goes next.',
    processes: [
      { name: 'Investment criteria', purpose: 'Hurdle rate, payback and the rules for saying yes.' },
      { name: 'Project approval', purpose: 'How large spends and new projects are proposed and approved.' },
      { name: 'Post-investment review', purpose: 'Did past investments deliver what was promised?' },
      { name: 'Distributions', purpose: 'Dividends, buybacks or owner draws, and when.' },
    ],
  },
];

const COLUMN = { width: 340, gap: 60 };
const GROUP_PAD = { side: 20, top: 56, bottom: 20 };
const CARD_W = COLUMN.width - GROUP_PAD.side * 2;
const CARD_GAP = 16;
const OBJECTIVE_H = 210;
const PROCESS_H = 260;
const HEADER_H = 170;
const ROW_GAP = 120;

const prompts = (...labels: string[]) => labels.map((label) => `**${label}:** `).join('\n\n');

/**
 * Financial operations map: a goal on top and one column per finance system. Each column holds an
 * objective and its processes, with empty Owner / Steps / Tools / Links prompts.
 */
export function financialOperationsMap(): TemplateSpec {
  const nodes: TemplateNodeSpec[] = [];
  const edges: TemplateEdgeSpec[] = [];
  const totalWidth = FINANCE_SYSTEMS.length * COLUMN.width + (FINANCE_SYSTEMS.length - 1) * COLUMN.gap;

  nodes.push({
    key: 'title',
    type: 'simpleText',
    x: 0,
    y: 0,
    width: 760,
    height: 70,
    data: { title: 'Financial operations map', content: 'Financial operations map', fontSize: 28, bgOpacity: 0, borderWidth: 0 },
  });
  nodes.push({
    key: 'goal',
    type: 'note',
    x: totalWidth / 2 - 260,
    y: 90,
    width: 520,
    height: HEADER_H,
    data: {
      title: 'Financial goal',
      content: `## Financial goal\n\n${prompts('Goal', 'Time horizon', 'Key metrics')}`,
      viewMode: 'view',
      ...paletteCard('neutral'),
    },
  });

  const groupHeight = GROUP_PAD.top + OBJECTIVE_H + FINANCE_SYSTEMS[0].processes.length * (PROCESS_H + CARD_GAP) + GROUP_PAD.bottom;
  FINANCE_SYSTEMS.forEach((system, i) => {
    const group = system.key;
    nodes.push({
      key: group,
      type: 'group',
      x: i * (COLUMN.width + COLUMN.gap),
      y: 90 + HEADER_H + ROW_GAP,
      width: COLUMN.width,
      height: groupHeight,
      data: { title: system.name, label: system.name, description: system.purpose, ...paletteGroup(system.palette) },
    });
    nodes.push({
      key: `${group}-objective`,
      type: 'note',
      parent: group,
      x: GROUP_PAD.side,
      y: GROUP_PAD.top,
      width: CARD_W,
      height: OBJECTIVE_H - CARD_GAP,
      data: {
        title: `${system.name}: objective`,
        content: `## Objective\n\n${prompts('Aim', 'Owner', 'Key metric', 'Target')}`,
        viewMode: 'view',
        ...paletteCard(system.palette),
      },
    });
    system.processes.forEach((process, j) => {
      nodes.push({
        key: `${group}-${j}`,
        type: 'note',
        parent: group,
        x: GROUP_PAD.side,
        y: GROUP_PAD.top + OBJECTIVE_H + j * (PROCESS_H + CARD_GAP),
        width: CARD_W,
        height: PROCESS_H,
        data: {
          title: process.name,
          content: `## ${process.name}\n\n_${process.purpose}_\n\n${prompts('Owner', 'Steps', 'Tools', 'Links')}`,
          viewMode: 'view',
          ...paletteCard('neutral'),
        },
      });
    });
    // Groups take no edges, so the goal connects to each system's objective.
    edges.push({ from: 'goal', to: `${group}-objective`, fromSide: 'bottom', toSide: 'top' });
  });

  return { nodes, edges };
}

import type { OpsMapSpec } from '../templates';

export const SALES_MAP: OpsMapSpec = {
  id: 'core.ops-map.sales',
  name: 'Sales map',
  description: 'Seven sales areas, from prospecting to performance, with their processes',
  goal: 'Sales goal',
  areas: [
    {
      key: 'prospecting', name: 'Prospecting', icon: 'Search', hue: 'blue',
      objective: 'Always have enough qualified people to talk to.',
      processes: [
        { name: 'Target accounts', icon: 'Target', purpose: 'Which companies or people to go after first.', columns: ['Criteria', 'Lists', 'Priority'] },
        { name: 'Outreach', icon: 'Megaphone', purpose: 'Calls, emails and messages that open conversations.', columns: ['Channels', 'Sequence', 'Volume'] },
        { name: 'Qualification', icon: 'ClipboardCheck', purpose: 'The questions that decide if a lead is worth pursuing.', columns: ['Questions', 'Pass', 'Disqualify'] },
        { name: 'Lead routing', icon: 'Network', purpose: 'Who gets which lead, and how fast they respond.', columns: ['Rules', 'Owners', 'Response time'] },
      ],
    },
    {
      key: 'pipeline', name: 'Pipeline', icon: 'Workflow', hue: 'purple',
      objective: 'See every deal, its stage and its chance to close.',
      processes: [
        { name: 'Deal stages', icon: 'Layers', purpose: 'The stages a deal moves through, with entry rules.', columns: ['Stages', 'Entry rules', 'Exit rules'] },
        { name: 'CRM hygiene', icon: 'Database', purpose: 'What must be filled in, and who keeps it clean.', columns: ['Required fields', 'Checks', 'Owner'] },
        { name: 'Pipeline review', icon: 'CalendarClock', purpose: 'The weekly look at deals, risks and next steps.', columns: ['Agenda', 'Risks', 'Actions'] },
        { name: 'Forecasting', icon: 'TrendingUp', purpose: 'How expected sales are estimated each period.', columns: ['Method', 'Categories', 'Accuracy'] },
      ],
    },
    {
      key: 'execution', name: 'Selling', icon: 'Handshake', hue: 'green',
      objective: 'Win more of the deals worth winning.',
      processes: [
        { name: 'Discovery', icon: 'Search', purpose: 'How the customer’s needs and decision process are uncovered.', columns: ['Questions', 'Notes', 'Next step'] },
        { name: 'Demo and proposal', icon: 'FileText', purpose: 'Showing the fit and putting the offer in writing.', columns: ['Demo', 'Proposal', 'Approval'] },
        { name: 'Objection handling', icon: 'Scale', purpose: 'Common objections and the best answers to them.', columns: ['Objection', 'Answer', 'Proof'] },
        { name: 'Closing', icon: 'FileCheck2', purpose: 'Contract, signature and the handoff after the win.', columns: ['Contract', 'Signature', 'Handoff'] },
      ],
    },
    {
      key: 'strategy', name: 'Sales strategy', icon: 'Target', hue: 'amber',
      objective: 'Focus the team on the markets and motions that pay best.',
      processes: [
        { name: 'Segments and territories', icon: 'Building2', purpose: 'How customers are split and who covers each part.', columns: ['Segments', 'Territories', 'Owners'] },
        { name: 'Sales motion', icon: 'Workflow', purpose: 'Self-serve, inside or field sales, and when each applies.', columns: ['Motion', 'Deal size', 'Team'] },
        { name: 'Quotas and targets', icon: 'Gauge', purpose: 'How targets are set and shared across the team.', columns: ['Method', 'Targets', 'Review'] },
        { name: 'Compensation plan', icon: 'Coins', purpose: 'How sellers are paid and what behaviour it rewards.', columns: ['Base', 'Commission', 'Rules'] },
      ],
    },
    {
      key: 'accounts', name: 'Account management', icon: 'HeartHandshake', hue: 'teal',
      objective: 'Keep customers successful and grow each account.',
      processes: [
        { name: 'Account plans', icon: 'ClipboardCheck', purpose: 'Goals, contacts and risks for each key account.', columns: ['Goals', 'Contacts', 'Risks'] },
        { name: 'Business reviews', icon: 'CalendarClock', purpose: 'Regular reviews of value delivered with the customer.', columns: ['Cadence', 'Agenda', 'Outcomes'] },
        { name: 'Renewals', icon: 'FileCheck2', purpose: 'How renewals are tracked and closed on time.', columns: ['Calendar', 'Steps', 'Risks'] },
        { name: 'Upsell and cross-sell', icon: 'TrendingUp', purpose: 'When and how to offer more to existing customers.', columns: ['Signals', 'Offers', 'Owner'] },
      ],
    },
    {
      key: 'enablement', name: 'Enablement', icon: 'GraduationCap', hue: 'pink',
      objective: 'Give sellers the skills, content and tools to win.',
      processes: [
        { name: 'Onboarding new sellers', icon: 'UserPlus', purpose: 'The path from first day to first deal.', columns: ['Week 1', 'Month 1', 'Ready check'] },
        { name: 'Playbooks', icon: 'BookOpen', purpose: 'The written way to sell, by segment or product.', columns: ['Playbooks', 'Owner', 'Updates'] },
        { name: 'Sales content', icon: 'FileText', purpose: 'Decks, case studies and one-pagers, and where they live.', columns: ['Assets', 'Stage', 'Location'] },
        { name: 'Coaching', icon: 'Users', purpose: 'Call reviews, role plays and one-to-ones.', columns: ['Format', 'Cadence', 'Focus'] },
      ],
    },
    {
      key: 'performance', name: 'Sales performance', icon: 'BarChart3', hue: 'gray',
      objective: 'Measure the team and improve where it counts.',
      processes: [
        { name: 'Sales metrics', icon: 'Gauge', purpose: 'The numbers that show the health of sales.', columns: ['Leading', 'Lagging', 'Targets'] },
        { name: 'Win/loss analysis', icon: 'Search', purpose: 'Why deals are won or lost, and what changes.', columns: ['Wins', 'Losses', 'Changes'] },
        { name: 'Team reviews', icon: 'Users', purpose: 'How individual performance is discussed and supported.', columns: ['Cadence', 'Inputs', 'Actions'] },
        { name: 'Process improvement', icon: 'Wrench', purpose: 'How the sales process itself gets better.', columns: ['Problem', 'Change', 'Result'] },
      ],
    },
  ],
};

import type { OpsMapSpec } from '../templates';

// Each area with a detailed map names that map's page, so the Area card can open it.
export const EXECUTIVE_MAP: OpsMapSpec = {
  id: 'core.ops-map.executive',
  name: 'Executive map',
  description: 'The whole business on one page: eight departments, each linked to its detailed map',
  goal: 'Company goal',
  areas: [
    {
      key: 'marketing', name: 'Marketing', icon: 'Megaphone', hue: 'purple', page: 'Marketing map',
      objective: 'Bring the right customers to the business.',
      processes: [
        { name: 'Positioning and brand', icon: 'Target', purpose: 'Who the business serves and how it is seen.', columns: ['Decisions', 'Owner', 'Review'] },
        { name: 'Demand generation', icon: 'TrendingUp', purpose: 'The channels that bring leads, and their cost.', columns: ['Channels', 'Budget', 'Results'] },
        { name: 'Marketing results', icon: 'BarChart3', purpose: 'The few numbers leadership looks at each month.', columns: ['Metrics', 'Targets', 'Trend'] },
      ],
    },
    {
      key: 'sales', name: 'Sales', icon: 'Handshake', hue: 'green', page: 'Sales map',
      objective: 'Turn demand into revenue, predictably.',
      processes: [
        { name: 'Sales strategy', icon: 'Target', purpose: 'Where the team sells, to whom, and how.', columns: ['Segments', 'Motion', 'Targets'] },
        { name: 'Pipeline and forecast', icon: 'Workflow', purpose: 'Expected revenue and the deals behind it.', columns: ['Pipeline', 'Forecast', 'Risks'] },
        { name: 'Key accounts', icon: 'HeartHandshake', purpose: 'The customers that matter most, and their health.', columns: ['Accounts', 'Health', 'Actions'] },
      ],
    },
    {
      key: 'product', name: 'Product and service', icon: 'Package', hue: 'pink',
      objective: 'Offer products and services customers value and pay for.',
      processes: [
        { name: 'Portfolio', icon: 'Layers', purpose: 'What the business sells today, and its margins.', columns: ['Offers', 'Margins', 'Status'] },
        { name: 'Roadmap', icon: 'CalendarClock', purpose: 'What is built or changed next, and why.', columns: ['Now', 'Next', 'Later'] },
        { name: 'Customer feedback', icon: 'Users', purpose: 'How customer input reaches product decisions.', columns: ['Sources', 'Themes', 'Decisions'] },
      ],
    },
    {
      key: 'operations', name: 'Operations', icon: 'Workflow', hue: 'blue', page: 'Operations map',
      objective: 'Deliver reliably, at the right cost and quality.',
      processes: [
        { name: 'Delivery', icon: 'Truck', purpose: 'How orders and services reach customers.', columns: ['Flow', 'Service levels', 'Issues'] },
        { name: 'Quality and risk', icon: 'ShieldCheck', purpose: 'The main quality and business risks, and their owners.', columns: ['Risks', 'Controls', 'Owners'] },
        { name: 'Operating metrics', icon: 'Gauge', purpose: 'The weekly numbers that show operations are healthy.', columns: ['Metrics', 'Targets', 'Trend'] },
      ],
    },
    {
      key: 'finance', name: 'Finance', icon: 'Wallet', hue: 'teal', page: 'Finance map',
      objective: 'Fund the plan and keep the business solvent.',
      processes: [
        { name: 'Budget and forecast', icon: 'Calculator', purpose: 'The yearly plan and the current outlook.', columns: ['Budget', 'Forecast', 'Variance'] },
        { name: 'Cash and funding', icon: 'PiggyBank', purpose: 'Cash runway and where the next funds come from.', columns: ['Cash', 'Runway', 'Funding'] },
        { name: 'Financial reporting', icon: 'FileText', purpose: 'Monthly results for leadership and owners.', columns: ['Reports', 'Audience', 'Schedule'] },
      ],
    },
    {
      key: 'people', name: 'People', icon: 'Users', hue: 'amber', page: 'HR map',
      objective: 'Attract, grow and keep the people the plan needs.',
      processes: [
        { name: 'Hiring plan', icon: 'UserPlus', purpose: 'The roles to fill this year, and their timing.', columns: ['Roles', 'Timing', 'Status'] },
        { name: 'Culture and engagement', icon: 'HeartHandshake', purpose: 'How the team feels, and what is done about it.', columns: ['Signals', 'Issues', 'Actions'] },
        { name: 'Leadership team', icon: 'Briefcase', purpose: 'Who leads each area and how they work together.', columns: ['Leaders', 'Areas', 'Rhythm'] },
      ],
    },
    {
      key: 'technology', name: 'Technology', icon: 'MonitorCog', hue: 'gray', page: 'IT map',
      objective: 'Run the business on secure, reliable systems.',
      processes: [
        { name: 'Core systems', icon: 'Server', purpose: 'The systems the business cannot run without.', columns: ['Systems', 'Owners', 'Health'] },
        { name: 'Security posture', icon: 'Lock', purpose: 'The main security risks and how they are handled.', columns: ['Risks', 'Controls', 'Gaps'] },
        { name: 'Technology roadmap', icon: 'Rocket', purpose: 'The technology changes planned for the year.', columns: ['Projects', 'Budget', 'Timing'] },
      ],
    },
    {
      key: 'legal', name: 'Legal and compliance', icon: 'Scale', hue: 'red',
      objective: 'Meet every legal duty and protect the business.',
      processes: [
        { name: 'Contracts', icon: 'FileCheck2', purpose: 'Key agreements, who approves them, and where they live.', columns: ['Types', 'Approval', 'Location'] },
        { name: 'Regulatory duties', icon: 'Landmark', purpose: 'Licences, filings and rules the business must follow.', columns: ['Duties', 'Deadlines', 'Owners'] },
        { name: 'Corporate records', icon: 'BookOpen', purpose: 'Company registers, board minutes and policies.', columns: ['Records', 'Location', 'Updates'] },
      ],
    },
  ],
};

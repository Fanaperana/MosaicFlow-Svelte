import type { OpsMapSpec } from '../templates';

export const OPERATIONS_MAP: OpsMapSpec = {
  id: 'core.ops-map.operations',
  name: 'Operations map',
  description: 'Eight operations areas, from suppliers to structure, with their processes',
  goal: 'Operations goal',
  areas: [
    {
      key: 'suppliers', name: 'Suppliers', icon: 'Truck', hue: 'blue',
      objective: 'Get what the business needs, on time, at the right cost.',
      processes: [
        { name: 'Supplier selection', icon: 'Search', purpose: 'How suppliers are found, compared and chosen.', columns: ['Needs', 'Criteria', 'Decision'] },
        { name: 'Purchasing', icon: 'ShoppingCart', purpose: 'From request to purchase order to delivery.', columns: ['Request', 'Order', 'Receipt'] },
        { name: 'Contracts and terms', icon: 'FileCheck2', purpose: 'Agreements, prices and renewal dates for each supplier.', columns: ['Contracts', 'Terms', 'Renewals'] },
        { name: 'Supplier review', icon: 'ClipboardCheck', purpose: 'How suppliers are scored and problems are raised.', columns: ['Scorecard', 'Issues', 'Actions'] },
      ],
    },
    {
      key: 'processes', name: 'Process management', icon: 'Workflow', hue: 'purple',
      objective: 'Run the business on written, repeatable processes.',
      processes: [
        { name: 'Process inventory', icon: 'Layers', purpose: 'The list of all processes and who owns each one.', columns: ['Processes', 'Owners', 'Status'] },
        { name: 'Standard procedures', icon: 'BookOpen', purpose: 'How procedures are written, stored and kept current.', columns: ['Template', 'Location', 'Review'] },
        { name: 'Automation', icon: 'Sparkles', purpose: 'Which steps are automated, and which should be next.', columns: ['Automated', 'Candidates', 'Tools'] },
        { name: 'Change control', icon: 'ShieldCheck', purpose: 'How a process change is proposed, tested and rolled out.', columns: ['Proposal', 'Test', 'Roll-out'] },
      ],
    },
    {
      key: 'delivery', name: 'Service delivery', icon: 'Package', hue: 'green',
      objective: 'Deliver what was promised to every customer.',
      processes: [
        { name: 'Order fulfilment', icon: 'Package', purpose: 'From confirmed order to delivered product or service.', columns: ['Intake', 'Fulfil', 'Confirm'] },
        { name: 'Scheduling', icon: 'CalendarClock', purpose: 'How work and people are booked against demand.', columns: ['Demand', 'Capacity', 'Schedule'] },
        { name: 'Customer support', icon: 'HeartHandshake', purpose: 'How questions and problems are received and solved.', columns: ['Channels', 'Triage', 'Resolution'] },
        { name: 'Service levels', icon: 'Gauge', purpose: 'The promises on speed and quality, and how they are tracked.', columns: ['Promises', 'Tracking', 'Breaches'] },
      ],
    },
    {
      key: 'quality', name: 'Quality', icon: 'ClipboardCheck', hue: 'teal',
      objective: 'Get it right the first time, and learn when it is not.',
      processes: [
        { name: 'Quality standards', icon: 'Scale', purpose: 'What good looks like for each product or service.', columns: ['Standards', 'Tolerances', 'Owners'] },
        { name: 'Inspections and checks', icon: 'Search', purpose: 'Where work is checked before it reaches the customer.', columns: ['Check points', 'Method', 'Records'] },
        { name: 'Defects and complaints', icon: 'Wrench', purpose: 'How problems are logged, fixed and traced to a cause.', columns: ['Log', 'Fix', 'Root cause'] },
        { name: 'Continuous improvement', icon: 'TrendingUp', purpose: 'The routine that turns problems into better ways of working.', columns: ['Ideas', 'Trials', 'Adopted'] },
      ],
    },
    {
      key: 'resources', name: 'Resource planning', icon: 'Calculator', hue: 'amber',
      objective: 'Have the right people, stock and equipment at the right time.',
      processes: [
        { name: 'Capacity planning', icon: 'Gauge', purpose: 'How much the business can deliver, and when to add more.', columns: ['Demand', 'Capacity', 'Gap'] },
        { name: 'Inventory', icon: 'Package', purpose: 'Stock levels, reorder points and counts.', columns: ['Items', 'Reorder', 'Counts'] },
        { name: 'Equipment and facilities', icon: 'Building2', purpose: 'Sites, equipment and their maintenance.', columns: ['Assets', 'Maintenance', 'Issues'] },
        { name: 'Staffing levels', icon: 'Users', purpose: 'How many people each team needs, by period.', columns: ['Teams', 'Needed', 'Gaps'] },
      ],
    },
    {
      key: 'measurement', name: 'Performance measurement', icon: 'BarChart3', hue: 'gray',
      objective: 'Know how well operations run, every week.',
      processes: [
        { name: 'Operating metrics', icon: 'Gauge', purpose: 'The few numbers that show operational health.', columns: ['Metrics', 'Targets', 'Sources'] },
        { name: 'Scorecards', icon: 'ClipboardCheck', purpose: 'The scorecard for each team and how it is shared.', columns: ['Teams', 'Measures', 'Cadence'] },
        { name: 'Operations review', icon: 'CalendarClock', purpose: 'The regular meeting that looks at results and acts.', columns: ['Agenda', 'Decisions', 'Follow-up'] },
        { name: 'Cost tracking', icon: 'Coins', purpose: 'Cost per unit, per order or per customer, over time.', columns: ['Costs', 'Drivers', 'Trends'] },
      ],
    },
    {
      key: 'risk', name: 'Risk management', icon: 'ShieldCheck', hue: 'red',
      objective: 'See risks early and keep the business running.',
      processes: [
        { name: 'Risk register', icon: 'ClipboardCheck', purpose: 'Known risks, how likely they are and their impact.', columns: ['Risks', 'Rating', 'Owner'] },
        { name: 'Business continuity', icon: 'Lock', purpose: 'How the business keeps working when something fails.', columns: ['Scenarios', 'Plan', 'Tests'] },
        { name: 'Health and safety', icon: 'HeartHandshake', purpose: 'Rules and checks that keep people safe at work.', columns: ['Rules', 'Training', 'Incidents'] },
        { name: 'Insurance', icon: 'ShieldCheck', purpose: 'Policies, cover and renewal dates.', columns: ['Policies', 'Cover', 'Renewals'] },
      ],
    },
    {
      key: 'structure', name: 'Organisation', icon: 'Network', hue: 'pink',
      objective: 'Make it clear who does what and who decides.',
      processes: [
        { name: 'Org chart', icon: 'Network', purpose: 'Teams, reporting lines and open roles.', columns: ['Teams', 'Leads', 'Open roles'] },
        { name: 'Roles and responsibilities', icon: 'Users', purpose: 'What each role owns, so nothing falls between seats.', columns: ['Roles', 'Owns', 'Hand-offs'] },
        { name: 'Decision rights', icon: 'Scale', purpose: 'Who decides, who is consulted, who is informed.', columns: ['Decisions', 'Decider', 'Consulted'] },
        { name: 'Meeting rhythm', icon: 'CalendarClock', purpose: 'The regular meetings and what each one is for.', columns: ['Meetings', 'Purpose', 'Attendees'] },
      ],
    },
  ],
};

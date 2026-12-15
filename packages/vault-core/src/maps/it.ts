import type { OpsMapSpec } from '../templates';

export const IT_MAP: OpsMapSpec = {
  id: 'core.ops-map.it',
  name: 'IT map',
  description: 'Seven technology areas, from infrastructure to projects, with their processes',
  goal: 'Technology goal',
  areas: [
    {
      key: 'infrastructure', name: 'Infrastructure', icon: 'Server', hue: 'blue',
      objective: 'Keep systems available, fast and ready to grow.',
      processes: [
        { name: 'Cloud and hosting', icon: 'Server', purpose: 'Where systems run and who manages them.', columns: ['Services', 'Providers', 'Owners'] },
        { name: 'Network', icon: 'Network', purpose: 'Office, remote and site connections.', columns: ['Sites', 'Equipment', 'Monitoring'] },
        { name: 'Backups and recovery', icon: 'Database', purpose: 'What is backed up, how often, and how restore is tested.', columns: ['Scope', 'Schedule', 'Restore tests'] },
        { name: 'Monitoring', icon: 'Gauge', purpose: 'Alerts on outages and slowdowns, and who responds.', columns: ['Checks', 'Alerts', 'On call'] },
      ],
    },
    {
      key: 'applications', name: 'Business applications', icon: 'MonitorCog', hue: 'purple',
      objective: 'Give each team the software it needs, connected and current.',
      processes: [
        { name: 'Application inventory', icon: 'Layers', purpose: 'Every application in use, its owner and its cost.', columns: ['Apps', 'Owners', 'Cost'] },
        { name: 'Integrations', icon: 'Workflow', purpose: 'How data moves between applications.', columns: ['Flows', 'Tools', 'Failures'] },
        { name: 'New tool requests', icon: 'ClipboardCheck', purpose: 'How a team asks for new software and how it is approved.', columns: ['Request', 'Review', 'Decision'] },
        { name: 'Updates and changes', icon: 'Wrench', purpose: 'How changes to applications are tested and released.', columns: ['Plan', 'Test', 'Release'] },
      ],
    },
    {
      key: 'service', name: 'IT service desk', icon: 'Wrench', hue: 'green',
      objective: 'Fix problems fast and keep people productive.',
      processes: [
        { name: 'Requests and tickets', icon: 'ClipboardCheck', purpose: 'How people ask for help and how tickets are handled.', columns: ['Channels', 'Triage', 'Resolution'] },
        { name: 'Incidents', icon: 'ShieldCheck', purpose: 'What happens when something important breaks.', columns: ['Detect', 'Respond', 'Review'] },
        { name: 'Device setup', icon: 'MonitorCog', purpose: 'Laptops and phones, from order to ready to use.', columns: ['Standard kit', 'Setup', 'Hand-over'] },
        { name: 'Self-help guides', icon: 'BookOpen', purpose: 'Answers to common questions, so people can help themselves.', columns: ['Topics', 'Location', 'Updates'] },
      ],
    },
    {
      key: 'security', name: 'Cybersecurity', icon: 'Lock', hue: 'red',
      objective: 'Protect the business and its customers from attacks and leaks.',
      processes: [
        { name: 'Access control', icon: 'Lock', purpose: 'Who can access what, and how access is granted and removed.', columns: ['Systems', 'Grant', 'Remove'] },
        { name: 'Security training', icon: 'GraduationCap', purpose: 'How people learn to spot phishing and other threats.', columns: ['Topics', 'Cadence', 'Tests'] },
        { name: 'Patching and updates', icon: 'Wrench', purpose: 'How systems and devices are kept up to date.', columns: ['Scope', 'Schedule', 'Exceptions'] },
        { name: 'Security incidents', icon: 'ShieldCheck', purpose: 'What to do when a breach is suspected.', columns: ['Report', 'Contain', 'Notify'] },
      ],
    },
    {
      key: 'data', name: 'Data and information', icon: 'Database', hue: 'teal',
      objective: 'Keep data correct, findable and handled lawfully.',
      processes: [
        { name: 'Data ownership', icon: 'Users', purpose: 'Who owns each key data set and keeps it correct.', columns: ['Data sets', 'Owners', 'Quality checks'] },
        { name: 'Document storage', icon: 'FileText', purpose: 'Where files live and how they are organised.', columns: ['Locations', 'Structure', 'Access'] },
        { name: 'Privacy and retention', icon: 'Scale', purpose: 'Personal data rules and how long data is kept.', columns: ['Rules', 'Retention', 'Deletion'] },
        { name: 'Reporting and BI', icon: 'BarChart3', purpose: 'How teams get the reports and data they need.', columns: ['Reports', 'Sources', 'Requests'] },
      ],
    },
    {
      key: 'assets', name: 'Assets and vendors', icon: 'Package', hue: 'amber',
      objective: 'Know what technology the business owns and pays for.',
      processes: [
        { name: 'Hardware inventory', icon: 'Package', purpose: 'Every device, who has it, and its age.', columns: ['Devices', 'Assigned to', 'Replace by'] },
        { name: 'Licences and subscriptions', icon: 'CreditCard', purpose: 'Software seats, renewals and unused licences.', columns: ['Licences', 'Renewals', 'Unused'] },
        { name: 'IT vendors', icon: 'Handshake', purpose: 'Contracts and contacts for technology suppliers.', columns: ['Vendors', 'Contracts', 'Contacts'] },
        { name: 'IT budget', icon: 'Calculator', purpose: 'Planned and actual technology spending.', columns: ['Planned', 'Actual', 'Variances'] },
      ],
    },
    {
      key: 'projects', name: 'Projects', icon: 'Rocket', hue: 'pink',
      objective: 'Deliver technology projects on time and on budget.',
      processes: [
        { name: 'Project intake', icon: 'ClipboardCheck', purpose: 'How new projects are proposed and prioritised.', columns: ['Proposal', 'Scoring', 'Decision'] },
        { name: 'Project delivery', icon: 'Workflow', purpose: 'The method used to plan and run projects.', columns: ['Plan', 'Execute', 'Close'] },
        { name: 'Status reporting', icon: 'FileText', purpose: 'How progress and risks are reported.', columns: ['Format', 'Audience', 'Cadence'] },
        { name: 'Roadmap', icon: 'CalendarClock', purpose: 'The technology plan for the next quarters.', columns: ['Now', 'Next', 'Later'] },
      ],
    },
  ],
};

import type { OpsMapSpec } from '../templates';

export const HR_MAP: OpsMapSpec = {
  id: 'core.ops-map.hr',
  name: 'HR map',
  description: 'Seven people areas, from workforce planning to employee relations, with their processes',
  goal: 'People goal',
  areas: [
    {
      key: 'planning', name: 'Workforce planning', icon: 'Users', hue: 'blue',
      objective: 'Have the right people in the right roles, ahead of need.',
      processes: [
        { name: 'Headcount plan', icon: 'Calculator', purpose: 'How many people each team needs this year, and when.', columns: ['Teams', 'Roles', 'Timing'] },
        { name: 'Role design', icon: 'Layers', purpose: 'What each role does and the level it sits at.', columns: ['Purpose', 'Duties', 'Level'] },
        { name: 'Succession', icon: 'Network', purpose: 'Who can step into key roles if someone leaves.', columns: ['Key roles', 'Successors', 'Gaps'] },
        { name: 'Contractors', icon: 'Briefcase', purpose: 'When outside help is used and how it is managed.', columns: ['Uses', 'Terms', 'Review'] },
      ],
    },
    {
      key: 'hiring', name: 'Hiring', icon: 'UserPlus', hue: 'green',
      objective: 'Hire good people quickly and fairly.',
      processes: [
        { name: 'Job posts', icon: 'Megaphone', purpose: 'How roles are written and where they are posted.', columns: ['Template', 'Channels', 'Approval'] },
        { name: 'Screening', icon: 'Search', purpose: 'How applicants are reviewed and shortlisted.', columns: ['Criteria', 'Steps', 'Response time'] },
        { name: 'Interviews', icon: 'Users', purpose: 'The interview steps, questions and scorecards.', columns: ['Stages', 'Interviewers', 'Scorecard'] },
        { name: 'Offers', icon: 'FileCheck2', purpose: 'How offers are approved, sent and accepted.', columns: ['Approval', 'Offer letter', 'Acceptance'] },
      ],
    },
    {
      key: 'employee-ops', name: 'Employee operations', icon: 'Briefcase', hue: 'teal',
      objective: 'Make every step from first day to last day smooth and correct.',
      processes: [
        { name: 'Onboarding', icon: 'Rocket', purpose: 'Everything a new hire needs before and after day one.', columns: ['Before day 1', 'Week 1', 'Month 1'] },
        { name: 'Employee records', icon: 'Database', purpose: 'Where personal data and contracts are stored, and who can see them.', columns: ['Records', 'Access', 'Retention'] },
        { name: 'Leave and time off', icon: 'CalendarClock', purpose: 'Holidays, sick leave and how requests are approved.', columns: ['Types', 'Requests', 'Tracking'] },
        { name: 'Offboarding', icon: 'ClipboardCheck', purpose: 'The steps when someone leaves, including access removal.', columns: ['Notice', 'Handover', 'Access removed'] },
      ],
    },
    {
      key: 'performance', name: 'Performance', icon: 'Gauge', hue: 'purple',
      objective: 'Make expectations clear and give honest feedback often.',
      processes: [
        { name: 'Goals', icon: 'Target', purpose: 'How individual goals are set and linked to team goals.', columns: ['Setting', 'Alignment', 'Check-ins'] },
        { name: 'One-to-ones', icon: 'Users', purpose: 'Regular manager conversations and what they cover.', columns: ['Cadence', 'Topics', 'Notes'] },
        { name: 'Performance reviews', icon: 'ClipboardCheck', purpose: 'The review cycle, inputs and ratings.', columns: ['Cycle', 'Inputs', 'Outcomes'] },
        { name: 'Improvement plans', icon: 'Wrench', purpose: 'How under-performance is addressed fairly.', columns: ['Trigger', 'Plan', 'Outcome'] },
      ],
    },
    {
      key: 'development', name: 'Development', icon: 'GraduationCap', hue: 'amber',
      objective: 'Help people grow, so the business grows with them.',
      processes: [
        { name: 'Training', icon: 'GraduationCap', purpose: 'Required and optional training, and how it is tracked.', columns: ['Required', 'Optional', 'Records'] },
        { name: 'Career paths', icon: 'TrendingUp', purpose: 'Levels and what it takes to move up.', columns: ['Levels', 'Expectations', 'Promotion'] },
        { name: 'Leadership development', icon: 'Users', purpose: 'How managers are chosen and trained.', columns: ['Selection', 'Program', 'Support'] },
        { name: 'Learning budget', icon: 'Coins', purpose: 'Money for courses and books, and how to use it.', columns: ['Amount', 'Rules', 'Approval'] },
      ],
    },
    {
      key: 'rewards', name: 'Pay and benefits', icon: 'Coins', hue: 'red',
      objective: 'Pay fairly and competitively, without surprises.',
      processes: [
        { name: 'Pay bands', icon: 'Scale', purpose: 'Salary ranges for each level and how they are set.', columns: ['Levels', 'Ranges', 'Sources'] },
        { name: 'Payroll', icon: 'Wallet', purpose: 'The monthly pay run, checks and corrections.', columns: ['Inputs', 'Run', 'Checks'] },
        { name: 'Benefits', icon: 'HeartHandshake', purpose: 'Health, pension and other benefits, and how to enrol.', columns: ['Benefits', 'Providers', 'Enrolment'] },
        { name: 'Pay reviews', icon: 'CalendarClock', purpose: 'When pay is reviewed and how raises are decided.', columns: ['Timing', 'Budget', 'Decisions'] },
      ],
    },
    {
      key: 'relations', name: 'Employee relations', icon: 'HeartHandshake', hue: 'pink',
      objective: 'Keep a workplace where people want to stay.',
      processes: [
        { name: 'Policies and handbook', icon: 'BookOpen', purpose: 'The rules everyone works by, in one place.', columns: ['Policies', 'Location', 'Updates'] },
        { name: 'Engagement surveys', icon: 'BarChart3', purpose: 'How the team is asked how it feels, and what follows.', columns: ['Survey', 'Results', 'Actions'] },
        { name: 'Grievances', icon: 'Scale', purpose: 'How concerns are raised, investigated and closed.', columns: ['Raise', 'Investigate', 'Resolve'] },
        { name: 'Recognition', icon: 'Sparkles', purpose: 'How good work is noticed and thanked.', columns: ['Moments', 'Format', 'Frequency'] },
      ],
    },
  ],
};

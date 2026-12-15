import type { OpsMapSpec } from '../templates';

export const MARKETING_MAP: OpsMapSpec = {
  id: 'core.ops-map.marketing',
  name: 'Marketing map',
  description: 'Eight marketing areas, from positioning to analytics, with their processes',
  goal: 'Marketing goal',
  areas: [
    {
      key: 'positioning', name: 'Positioning', icon: 'Target', hue: 'purple',
      objective: 'Know exactly who the business serves and why they should choose it.',
      processes: [
        { name: 'Ideal customer profile', icon: 'Users', purpose: 'Who buys, why they buy, and who is not a fit.', columns: ['Traits', 'Pains', 'Not a fit'] },
        { name: 'Market research', icon: 'Search', purpose: 'How the team learns about the market and keeps it current.', columns: ['Questions', 'Methods', 'Findings'] },
        { name: 'Competitor review', icon: 'Scale', purpose: 'Who the alternatives are and how the business compares.', columns: ['Competitors', 'Strengths', 'Gaps'] },
        { name: 'Value proposition', icon: 'Sparkles', purpose: 'The promise to the customer, in one clear statement.', columns: ['Promise', 'Proof', 'Differences'] },
      ],
    },
    {
      key: 'brand', name: 'Brand', icon: 'Sparkles', hue: 'pink',
      objective: 'Be recognised and remembered for the right reasons.',
      processes: [
        { name: 'Brand identity', icon: 'Layers', purpose: 'Name, logo, colours and type, and where the files live.', columns: ['Assets', 'Rules', 'Owners'] },
        { name: 'Voice and messaging', icon: 'Megaphone', purpose: 'How the brand speaks, and the key messages for each audience.', columns: ['Tone', 'Key messages', 'Words to avoid'] },
        { name: 'Brand guidelines', icon: 'BookOpen', purpose: 'The rules that keep every piece consistent.', columns: ['Do', 'Do not', 'Approval'] },
        { name: 'Reputation', icon: 'ShieldCheck', purpose: 'How reviews, mentions and public feedback are watched and answered.', columns: ['Sources', 'Response', 'Escalation'] },
      ],
    },
    {
      key: 'offers', name: 'Offers', icon: 'Package', hue: 'amber',
      objective: 'Sell offers that customers want at a price that works.',
      processes: [
        { name: 'Offer design', icon: 'Package', purpose: 'What is included in each offer and for whom.', columns: ['Offers', 'Contents', 'Audience'] },
        { name: 'Pricing', icon: 'Coins', purpose: 'How prices are set, tested and changed.', columns: ['Model', 'Tests', 'Changes'] },
        { name: 'Promotions', icon: 'Rocket', purpose: 'Discounts and campaigns, with their rules and limits.', columns: ['Calendar', 'Rules', 'Results'] },
        { name: 'Guarantees', icon: 'ShieldCheck', purpose: 'The promises that remove risk for the buyer.', columns: ['Terms', 'Claims', 'Cost'] },
      ],
    },
    {
      key: 'content', name: 'Content', icon: 'FileText', hue: 'blue',
      objective: 'Publish content that earns attention and trust.',
      processes: [
        { name: 'Content strategy', icon: 'Target', purpose: 'Topics, formats and channels, and why each one.', columns: ['Topics', 'Formats', 'Channels'] },
        { name: 'Editorial calendar', icon: 'CalendarClock', purpose: 'What is published when, and who makes it.', columns: ['Planned', 'In production', 'Published'] },
        { name: 'Production', icon: 'Wrench', purpose: 'From brief to published piece, with review steps.', columns: ['Brief', 'Create', 'Review'] },
        { name: 'Distribution', icon: 'Network', purpose: 'How each piece reaches people after it is published.', columns: ['Channels', 'Reuse', 'Schedule'] },
      ],
    },
    {
      key: 'traffic', name: 'Traffic', icon: 'TrendingUp', hue: 'teal',
      objective: 'Bring the right people to the business, at a cost it can afford.',
      processes: [
        { name: 'Search (SEO)', icon: 'Search', purpose: 'How the business is found in search results.', columns: ['Keywords', 'Pages', 'Technical'] },
        { name: 'Paid ads', icon: 'Megaphone', purpose: 'Paid channels, budgets and how spend is controlled.', columns: ['Channels', 'Budget', 'Targets'] },
        { name: 'Social media', icon: 'Users', purpose: 'Which networks, how often, and what is posted.', columns: ['Networks', 'Cadence', 'Engagement'] },
        { name: 'Partnerships', icon: 'Handshake', purpose: 'Affiliates, referrals and co-marketing partners.', columns: ['Partners', 'Terms', 'Tracking'] },
      ],
    },
    {
      key: 'conversion', name: 'Conversion', icon: 'ShoppingCart', hue: 'green',
      objective: 'Turn visitors into leads and leads into customers.',
      processes: [
        { name: 'Landing pages', icon: 'FileText', purpose: 'The pages that turn visits into sign-ups or sales.', columns: ['Pages', 'Offers', 'Tests'] },
        { name: 'Lead capture', icon: 'UserPlus', purpose: 'Forms, magnets and how leads enter the system.', columns: ['Entry points', 'Data captured', 'Routing'] },
        { name: 'Nurture emails', icon: 'Workflow', purpose: 'The sequences that move a lead toward buying.', columns: ['Sequences', 'Triggers', 'Exit'] },
        { name: 'Handoff to sales', icon: 'Handshake', purpose: 'When a lead is ready for sales and how it is passed on.', columns: ['Criteria', 'Handoff', 'Feedback'] },
      ],
    },
    {
      key: 'growth', name: 'Retention and growth', icon: 'HeartHandshake', hue: 'red',
      objective: 'Keep customers longer and grow what they buy.',
      processes: [
        { name: 'Onboarding', icon: 'Rocket', purpose: 'The first days of a new customer, step by step.', columns: ['Welcome', 'First value', 'Check-in'] },
        { name: 'Loyalty', icon: 'HeartHandshake', purpose: 'Programs and habits that reward repeat customers.', columns: ['Program', 'Rewards', 'Results'] },
        { name: 'Referrals', icon: 'Users', purpose: 'How happy customers bring new ones.', columns: ['Ask', 'Reward', 'Tracking'] },
        { name: 'Win-back', icon: 'Target', purpose: 'How lost or quiet customers are brought back.', columns: ['Signals', 'Offer', 'Result'] },
      ],
    },
    {
      key: 'analytics', name: 'Analytics', icon: 'BarChart3', hue: 'gray',
      objective: 'Know which marketing works, and spend more on it.',
      processes: [
        { name: 'Tracking setup', icon: 'Database', purpose: 'What is tracked, with which tools, and how it is checked.', columns: ['Events', 'Tools', 'Checks'] },
        { name: 'Dashboards', icon: 'Gauge', purpose: 'The views the team looks at, and how often.', columns: ['Metrics', 'Audience', 'Cadence'] },
        { name: 'Attribution', icon: 'Network', purpose: 'How sales are credited to channels and campaigns.', columns: ['Model', 'Sources', 'Limits'] },
        { name: 'Experiments', icon: 'Sparkles', purpose: 'How tests are planned, run and decided.', columns: ['Idea', 'Test', 'Decision'] },
      ],
    },
  ],
};

// Operational map blocks: an Area (a column header with its objective) and a Process (a card with
// owner, tools, sub-columns of steps and document links). Node data is untyped JSON on disk, so
// every reader goes through the parse functions here; the app and the MCP server share them.

export const OPS_HUES = ['blue', 'purple', 'teal', 'green', 'amber', 'red', 'pink', 'gray'] as const;
export type OpsHue = (typeof OPS_HUES)[number];

/** Lucide icon names that blocks can show; the app maps each name to its component. */
export const OPS_ICON_NAMES = [
  'Banknote', 'BarChart3', 'BookOpen', 'Briefcase', 'Building2', 'Calculator', 'CalendarClock', 'ChartPie',
  'ClipboardCheck', 'Coins', 'CreditCard', 'Database', 'FileCheck2', 'FileText', 'Gauge', 'GraduationCap',
  'Handshake', 'HeartHandshake', 'Landmark', 'Layers', 'LineChart', 'Lock', 'Megaphone', 'MonitorCog', 'Network',
  'Package', 'PiggyBank', 'Receipt', 'Rocket', 'Scale', 'Search', 'Server', 'ShieldCheck', 'ShoppingCart',
  'Sparkles', 'Target', 'TrendingUp', 'Truck', 'UserPlus', 'Users', 'Wallet', 'Workflow', 'Wrench',
] as const;
export type OpsIconName = (typeof OPS_ICON_NAMES)[number];

export const OPS_STATUSES = ['undocumented', 'draft', 'in-place', 'needs-work'] as const;
export type OpsStatus = (typeof OPS_STATUSES)[number];

export const OPS_STATUS_LABELS: Record<OpsStatus, string> = {
  undocumented: 'Not documented',
  draft: 'Draft',
  'in-place': 'In place',
  'needs-work': 'Needs work',
};

export interface OpsTool {
  name: string;
  /** Website of the tool; its favicon is the logo. */
  domain?: string;
}

export interface OpsColumn {
  id: string;
  heading: string;
  items: string[];
}

export interface OpsLink {
  label: string;
  url: string;
}

export interface OpsProcess {
  purpose: string;
  icon: string;
  hue: OpsHue;
  status: OpsStatus;
  owner: string;
  tools: OpsTool[];
  columns: OpsColumn[];
  links: OpsLink[];
}

export interface OpsArea {
  objective: string;
  owner: string;
  metric: string;
  target: string;
  icon: string;
  hue: OpsHue;
  /** Name of a page with the detailed map of this area. */
  page: string;
}

const str = (v: unknown) => (typeof v === 'string' ? v : '');
const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;
const objects = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> => !!x && typeof x === 'object') : [];

export function parseOpsProcess(data: Record<string, unknown>): OpsProcess {
  return {
    purpose: str(data.purpose),
    icon: str(data.icon),
    hue: pick(data.hue, OPS_HUES, 'gray'),
    status: pick(data.status, OPS_STATUSES, 'undocumented'),
    owner: str(data.owner),
    tools: objects(data.tools)
      .map((t) => ({ name: str(t.name).trim(), ...(isDomain(str(t.domain)) ? { domain: str(t.domain) } : {}) }))
      .filter((t) => t.name),
    columns: objects(data.columns).map((c, i) => ({
      id: str(c.id) || `col-${i}`,
      heading: str(c.heading),
      items: Array.isArray(c.items) ? c.items.map(str) : [],
    })),
    links: objects(data.links)
      .map((l) => ({ label: str(l.label), url: str(l.url) }))
      .filter((l) => isWebUrl(l.url)),
  };
}

export function parseOpsArea(data: Record<string, unknown>): OpsArea {
  return {
    objective: str(data.objective),
    owner: str(data.owner),
    metric: str(data.metric),
    target: str(data.target),
    icon: str(data.icon),
    hue: pick(data.hue, OPS_HUES, 'gray'),
    page: str(data.page),
  };
}

const DOMAIN = /^(?=.{3,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export function isDomain(value: string): boolean {
  return DOMAIN.test(value);
}

/** Only http(s) links are kept: they open in the browser, nothing else is run. */
export function isWebUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

/** Logo of a tool: the favicon of its website. Only the domain leaves the app. */
export function faviconUrl(domain: string): string {
  return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;
}

// Common business tools, so typing a name is enough to get the logo.
const KNOWN_TOOLS: Record<string, string> = {
  quickbooks: 'quickbooks.intuit.com',
  xero: 'xero.com',
  'freshbooks': 'freshbooks.com',
  'netsuite': 'netsuite.com',
  sage: 'sage.com',
  stripe: 'stripe.com',
  paypal: 'paypal.com',
  square: 'squareup.com',
  'bill.com': 'bill.com',
  ramp: 'ramp.com',
  brex: 'brex.com',
  expensify: 'expensify.com',
  gusto: 'gusto.com',
  adp: 'adp.com',
  rippling: 'rippling.com',
  deel: 'deel.com',
  bamboohr: 'bamboohr.com',
  workday: 'workday.com',
  greenhouse: 'greenhouse.com',
  lever: 'lever.co',
  'linkedin': 'linkedin.com',
  carta: 'carta.com',
  avalara: 'avalara.com',
  excel: 'microsoft.com',
  'google sheets': 'sheets.google.com',
  sheets: 'sheets.google.com',
  'google drive': 'drive.google.com',
  sharepoint: 'sharepoint.com',
  dropbox: 'dropbox.com',
  notion: 'notion.so',
  confluence: 'atlassian.com',
  jira: 'atlassian.com',
  asana: 'asana.com',
  trello: 'trello.com',
  monday: 'monday.com',
  clickup: 'clickup.com',
  linear: 'linear.app',
  slack: 'slack.com',
  teams: 'teams.microsoft.com',
  zoom: 'zoom.us',
  hubspot: 'hubspot.com',
  salesforce: 'salesforce.com',
  pipedrive: 'pipedrive.com',
  zendesk: 'zendesk.com',
  intercom: 'intercom.com',
  mailchimp: 'mailchimp.com',
  shopify: 'shopify.com',
  'google analytics': 'analytics.google.com',
  'google ads': 'ads.google.com',
  'meta ads': 'facebook.com',
  canva: 'canva.com',
  figma: 'figma.com',
  wordpress: 'wordpress.org',
  webflow: 'webflow.com',
  github: 'github.com',
  'microsoft 365': 'microsoft.com',
  'google workspace': 'workspace.google.com',
  okta: 'okta.com',
  '1password': '1password.com',
  aws: 'aws.amazon.com',
  azure: 'azure.microsoft.com',
  docusign: 'docusign.com',
  tableau: 'tableau.com',
  'power bi': 'powerbi.microsoft.com',
  looker: 'looker.com',
};

/** Turns what the user typed ("Xero", "xero.com", "https://www.xero.com/us") into a tool. */
export function toolFromInput(input: string): OpsTool | null {
  const text = input.trim();
  if (!text) return null;
  const known = KNOWN_TOOLS[text.toLowerCase()];
  if (known) return { name: text, domain: known };
  let host = text;
  if (isWebUrl(text)) host = new URL(text).hostname;
  host = host.replace(/^www\./i, '').toLowerCase();
  if (isDomain(host)) {
    const base = host.split('.').slice(-2, -1)[0] ?? host;
    return { name: base.charAt(0).toUpperCase() + base.slice(1), domain: host };
  }
  return { name: text };
}

/** Turns a pasted URL (optionally "Label https://...") into a link; null when there is no web URL. */
export function linkFromInput(input: string): OpsLink | null {
  const text = input.trim();
  const match = /(https?:\/\/\S+)$/i.exec(text);
  if (!match || !isWebUrl(match[1])) return null;
  const url = match[1];
  const label = text.slice(0, match.index).trim() || new URL(url).hostname.replace(/^www\./, '');
  return { label, url };
}

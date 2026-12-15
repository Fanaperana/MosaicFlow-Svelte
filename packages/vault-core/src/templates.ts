// Built-in canvas templates as plain data, so the app (Insert template) and an MCP server can share them.

import type { Side } from './builders';
import type { OpsColumn, OpsHue } from './ops';
import { EXECUTIVE_MAP } from './maps/executive';
import { FINANCE_MAP } from './maps/finance';
import { HR_MAP } from './maps/hr';
import { IT_MAP } from './maps/it';
import { MARKETING_MAP } from './maps/marketing';
import { OPERATIONS_MAP } from './maps/operations';
import { SALES_MAP } from './maps/sales';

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

/** An operational map: a goal on top and one column per area, each with its processes. */
export interface OpsMapSpec {
  id: string;
  name: string;
  description: string;
  goal: string;
  areas: {
    key: string;
    name: string;
    icon: string;
    hue: OpsHue;
    objective: string;
    /** Page with the detailed map of this area (executive map only). */
    page?: string;
    processes: { name: string; icon: string; purpose: string; columns: string[] }[];
  }[];
}

const COLUMN = { width: 640, gap: 80 };
const GROUP_PAD = { side: 20, top: 52, bottom: 20 };
const CARD_W = COLUMN.width - GROUP_PAD.side * 2;
const CARD_GAP = 16;
const AREA_H = 170;
const PROCESS_H = 230;
const ROW_GAP = 120;

const card = { borderRadius: 8 };

/** Lays out an operational map. Every field the user fills in starts empty. */
export function opsMapTemplate(map: OpsMapSpec): TemplateSpec {
  const nodes: TemplateNodeSpec[] = [];
  const edges: TemplateEdgeSpec[] = [];
  const n = map.areas.length;
  const totalWidth = n * COLUMN.width + (n - 1) * COLUMN.gap;

  nodes.push({
    key: 'title', type: 'simpleText', x: 0, y: 0, width: 1200, height: 80,
    data: { title: map.name, content: map.name, fontSize: 48, bgOpacity: 0, borderWidth: 0 },
  });
  nodes.push({
    key: 'goal', type: 'opsArea', x: totalWidth / 2 - CARD_W / 2, y: 100, width: CARD_W, height: AREA_H,
    data: { title: map.goal, objective: '', owner: '', metric: '', target: '', hue: 'gray', icon: 'Target', ...card },
  });

  const tallest = Math.max(...map.areas.map((a) => a.processes.length));
  const groupHeight = GROUP_PAD.top + AREA_H + CARD_GAP + tallest * (PROCESS_H + CARD_GAP) + GROUP_PAD.bottom;
  map.areas.forEach((area, i) => {
    const group = area.key;
    nodes.push({
      key: group, type: 'group',
      x: i * (COLUMN.width + COLUMN.gap), y: 100 + AREA_H + ROW_GAP,
      width: COLUMN.width, height: groupHeight,
      // An explicit faint tint: the app's default node colour is a dark hex that groups draw as is.
      data: { title: area.name, label: area.name, color: 'rgba(128, 128, 128, 0.06)', borderColor: 'rgba(128, 128, 128, 0.35)' },
    });
    nodes.push({
      key: `${group}-area`, type: 'opsArea', parent: group,
      x: GROUP_PAD.side, y: GROUP_PAD.top, width: CARD_W, height: AREA_H,
      data: {
        title: area.name, objective: area.objective, owner: '', metric: '', target: '',
        hue: area.hue, icon: area.icon, ...(area.page ? { page: area.page } : {}), ...card,
      },
    });
    area.processes.forEach((process, j) => {
      const columns: OpsColumn[] = process.columns.map((heading, c) => ({ id: `c${c}`, heading, items: [] }));
      nodes.push({
        key: `${group}-${j}`, type: 'opsProcess', parent: group,
        x: GROUP_PAD.side, y: GROUP_PAD.top + AREA_H + CARD_GAP + j * (PROCESS_H + CARD_GAP),
        width: CARD_W, height: PROCESS_H,
        data: {
          title: process.name, purpose: process.purpose, icon: process.icon, hue: area.hue,
          status: 'undocumented', owner: '', tools: [], links: [], columns, ...card,
        },
      });
    });
    edges.push({ from: 'goal', to: `${group}-area`, fromSide: 'bottom', toSide: 'top' });
  });

  return { nodes, edges };
}

/** The executive map first: it is the entry point and links to the others. */
export const OPS_MAPS: OpsMapSpec[] = [EXECUTIVE_MAP, MARKETING_MAP, SALES_MAP, OPERATIONS_MAP, FINANCE_MAP, HR_MAP, IT_MAP];

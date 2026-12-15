import { describe, expect, it } from 'vitest';
import { financialOperationsMap, type TemplateNodeSpec } from '../src/templates';
import { rectsOverlap } from '../src/layout';

// Node types the app ships with; a template using anything else would be skipped on insert.
const CORE_TYPES = new Set(['note', 'group', 'simpleText']);

const rect = (n: TemplateNodeSpec) => ({ x: n.x, y: n.y, width: n.width, height: n.height });

describe('financial operations map template', () => {
  const { nodes, edges } = financialOperationsMap();
  const byKey = new Map(nodes.map((n) => [n.key, n]));

  it('has a goal and eight systems, each with an objective and processes', () => {
    const groups = nodes.filter((n) => n.type === 'group');
    expect(groups.map((g) => g.data.label)).toEqual([
      'Accounting', 'Financial Planning', 'Capital Structure', 'Revenue & Receivables',
      'Expenses & Payables', 'Tax Compliance', 'Cash Management', 'Capital Allocation',
    ]);
    for (const g of groups) {
      const children = nodes.filter((n) => n.parent === g.key);
      expect(children.some((c) => c.key.endsWith('-objective'))).toBe(true);
      expect(children.length).toBeGreaterThanOrEqual(4);
    }
    expect(byKey.get('goal')?.type).toBe('note');
  });

  it('uses core node types and unique keys', () => {
    expect(byKey.size).toBe(nodes.length);
    for (const n of nodes) expect(CORE_TYPES.has(n.type)).toBe(true);
  });

  it('leaves every prompt empty', () => {
    for (const n of nodes.filter((n) => n.type === 'note')) {
      const content = String(n.data.content);
      for (const line of content.split('\n').filter((l) => l.startsWith('**'))) expect(line).toMatch(/^\*\*[^*]+:\*\* $/);
    }
  });

  it('keeps children inside their group, apart from each other', () => {
    for (const g of nodes.filter((n) => n.type === 'group')) {
      const children = nodes.filter((n) => n.parent === g.key);
      for (const c of children) {
        expect(byKey.get(c.parent!)?.type).toBe('group');
        expect(c.x).toBeGreaterThanOrEqual(0);
        expect(c.y).toBeGreaterThanOrEqual(0);
        expect(c.x + c.width).toBeLessThanOrEqual(g.width);
        expect(c.y + c.height).toBeLessThanOrEqual(g.height);
      }
      for (const [i, a] of children.entries())
        for (const b of children.slice(i + 1)) expect(rectsOverlap(rect(a), rect(b))).toBe(false);
    }
  });

  it('keeps top-level nodes from overlapping', () => {
    const top = nodes.filter((n) => !n.parent);
    for (const [i, a] of top.entries())
      for (const b of top.slice(i + 1)) expect(rectsOverlap(rect(a), rect(b)), `${a.key} / ${b.key}`).toBe(false);
  });

  it('links the goal to every system, never to a group', () => {
    // Group nodes are not connectable: the app drops an edge to one without an error.
    for (const e of edges) {
      expect(byKey.get(e.from)?.type).toBe('note');
      expect(byKey.get(e.to)?.type).toBe('note');
    }
    expect(edges.filter((e) => e.from === 'goal')).toHaveLength(8);
  });
});

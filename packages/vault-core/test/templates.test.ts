import { describe, expect, it } from 'vitest';
import { OPS_ICON_NAMES, parseOpsArea, parseOpsProcess } from '../src/ops';
import { OPS_MAPS, opsMapTemplate, type TemplateNodeSpec } from '../src/templates';
import { rectsOverlap } from '../src/layout';

const icons = new Set<string>(OPS_ICON_NAMES);

describe.each(OPS_MAPS.map((m) => [m.name, m] as const))('%s', (_name, map) => {
  const { nodes, edges } = opsMapTemplate(map);
  const byKey = new Map(nodes.map((n) => [n.key, n]));

  it('has unique keys and only known node types', () => {
    expect(byKey.size).toBe(nodes.length);
    for (const n of nodes) expect(['simpleText', 'group', 'opsArea', 'opsProcess']).toContain(n.type);
  });

  it('has one column per area with an Area head and its processes', () => {
    for (const area of map.areas) {
      const kids = nodes.filter((n) => n.parent === area.key);
      expect(byKey.get(area.key)?.type).toBe('group');
      expect(kids.filter((k) => k.type === 'opsArea')).toHaveLength(1);
      expect(kids.filter((k) => k.type === 'opsProcess')).toHaveLength(area.processes.length);
    }
  });

  it('stores data that the parsers read back unchanged', () => {
    for (const n of nodes) {
      if (n.type === 'opsProcess') {
        const p = parseOpsProcess(n.data);
        expect(p.columns.length).toBeGreaterThanOrEqual(2);
        expect(p.columns.length).toBeLessThanOrEqual(4);
        expect(p.columns.every((c) => c.heading && c.items.length === 0)).toBe(true);
        expect(p.purpose).not.toBe('');
        expect(n.data.hue).toBe(p.hue);
      }
      if (n.type === 'opsArea') expect(n.data.hue).toBe(parseOpsArea(n.data).hue);
    }
  });

  it('uses only icons the app can draw', () => {
    for (const n of nodes) if (typeof n.data.icon === 'string') expect(icons, `${n.key}: ${n.data.icon}`).toContain(n.data.icon);
  });

  it('keeps children inside their column and nothing overlaps', () => {
    for (const n of nodes.filter((k) => k.parent)) {
      const g = byKey.get(n.parent!)!;
      expect(n.x + n.width).toBeLessThanOrEqual(g.width);
      expect(n.y + n.height).toBeLessThanOrEqual(g.height);
    }
    const check = (list: TemplateNodeSpec[]) => {
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) expect(rectsOverlap(list[i], list[j]), `${list[i].key} / ${list[j].key}`).toBe(false);
    };
    check(nodes.filter((n) => !n.parent));
    for (const area of map.areas) check(nodes.filter((n) => n.parent === area.key));
  });

  it('links the goal to every Area head, never to a group', () => {
    expect(edges).toHaveLength(map.areas.length);
    for (const e of edges) {
      expect(byKey.get(e.from)?.type).toBe('opsArea');
      expect(byKey.get(e.to)?.type).toBe('opsArea');
    }
  });
});

describe('the set of maps', () => {
  it('has unique ids and names', () => {
    expect(new Set(OPS_MAPS.map((m) => m.id)).size).toBe(OPS_MAPS.length);
    expect(new Set(OPS_MAPS.map((m) => m.name)).size).toBe(OPS_MAPS.length);
  });

  it('links each Area page to the name of another map', () => {
    const names = new Set(OPS_MAPS.map((m) => m.name));
    const pages = OPS_MAPS.flatMap((m) => m.areas.flatMap((a) => (a.page ? [a.page] : [])));
    expect(pages.length).toBeGreaterThanOrEqual(6);
    for (const page of pages) expect(names, page).toContain(page);
  });
});

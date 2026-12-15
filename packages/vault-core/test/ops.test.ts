import { describe, expect, it } from 'vitest';
import { faviconUrl, linkFromInput, parseOpsArea, parseOpsProcess, toolFromInput } from '../src/ops';

describe('parseOpsProcess', () => {
  it('fills defaults for empty data', () => {
    expect(parseOpsProcess({})).toEqual({
      purpose: '', icon: '', hue: 'gray', status: 'undocumented', owner: '', tools: [], columns: [], links: [],
    });
  });

  it('drops unknown enum values, bad tools and non-web links', () => {
    const p = parseOpsProcess({
      hue: 'neon',
      status: 'done',
      tools: [{ name: ' Xero ', domain: 'xero.com' }, { name: '' }, { name: 'X', domain: 'not a domain' }, 'junk'],
      columns: [{ heading: 'Steps', items: ['a', 3] }],
      links: [{ label: 'Doc', url: 'https://example.com/a' }, { label: 'Bad', url: 'javascript:alert(1)' }, { label: 'File', url: 'file:///c:/x' }],
    });
    expect(p.hue).toBe('gray');
    expect(p.status).toBe('undocumented');
    expect(p.tools).toEqual([{ name: 'Xero', domain: 'xero.com' }, { name: 'X' }]);
    expect(p.columns).toEqual([{ id: 'col-0', heading: 'Steps', items: ['a', ''] }]);
    expect(p.links).toEqual([{ label: 'Doc', url: 'https://example.com/a' }]);
  });

  it('parses an area', () => {
    expect(parseOpsArea({ objective: 'Grow', hue: 'teal', page: 'Finance map' })).toMatchObject({ objective: 'Grow', hue: 'teal', page: 'Finance map', owner: '' });
  });
});

describe('toolFromInput', () => {
  it('knows common tools by name', () => {
    expect(toolFromInput('QuickBooks')).toEqual({ name: 'QuickBooks', domain: 'quickbooks.intuit.com' });
  });

  it('takes a domain or a URL', () => {
    expect(toolFromInput('mercury.com')).toEqual({ name: 'Mercury', domain: 'mercury.com' });
    expect(toolFromInput('https://www.pennylane.com/en')).toEqual({ name: 'Pennylane', domain: 'pennylane.com' });
  });

  it('keeps an unknown name without a logo, and ignores blank input', () => {
    expect(toolFromInput('Our ERP')).toEqual({ name: 'Our ERP' });
    expect(toolFromInput('   ')).toBeNull();
  });
});

describe('linkFromInput', () => {
  it('reads a bare URL or a label followed by a URL', () => {
    expect(linkFromInput('https://www.example.com/budget')).toEqual({ label: 'example.com', url: 'https://www.example.com/budget' });
    expect(linkFromInput('2025 budget https://docs.example.com/b')).toEqual({ label: '2025 budget', url: 'https://docs.example.com/b' });
  });

  it('rejects text without a web URL', () => {
    expect(linkFromInput('budget')).toBeNull();
    expect(linkFromInput('ftp://x.com/a')).toBeNull();
  });
});

it('builds the favicon URL from the domain only', () => {
  expect(faviconUrl('xero.com')).toBe('https://icons.duckduckgo.com/ip3/xero.com.ico');
});

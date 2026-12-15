/**
 * Node Shared Utilities
 * 
 * Common utilities used by all node components.
 * Eliminates duplicate code across nodes (DRY).
 */

// ============================================================================
// COLOR UTILITIES
// ============================================================================

/**
 * Stored colours that were the dark-only defaults and the DESIGN_GUIDE palette. They map to CSS
 * variables (app.css) that change with light and dark mode, so maps made for the dark canvas stay
 * readable in light mode. The vault files keep the hex; any other colour is the user's and stays as is.
 */
const THEMED_COLORS: Record<string, string> = {
  '#1e1e1e': 'var(--mf-node-fill)',
  '#1a1d21': 'var(--mf-node-fill)',
  '#18181d': 'var(--mf-node-fill)',
  '#14152b': 'var(--mf-node-fill)',
  '#333': 'var(--mf-node-border)',
  '#333333': 'var(--mf-node-border)',
  '#27272a': 'var(--mf-node-border)',
  '#e0e0e0': 'var(--mf-node-text)',
  '#e4e4e7': 'var(--mf-node-text)',
  '#f5f5f5': 'var(--mf-node-text)',
  '#0d1117': 'var(--mf-canvas)',
  '#e5e7eb': 'var(--mf-pal-neutral-border)',
  '#1d1a2e': 'var(--mf-pal-violet-fill)',
  '#c4b5fd': 'var(--mf-pal-violet-text)',
  '#11251f': 'var(--mf-pal-teal-fill)',
  '#5eead4': 'var(--mf-pal-teal-text)',
  '#2a2212': 'var(--mf-pal-amber-fill)',
  '#fcd34d': 'var(--mf-pal-amber-text)',
  '#121c30': 'var(--mf-pal-blue-fill)',
  '#93c5fd': 'var(--mf-pal-blue-text)',
  '#2a1319': 'var(--mf-pal-rose-fill)',
  '#fda4af': 'var(--mf-pal-rose-text)',
  '#0f2219': 'var(--mf-pal-emerald-fill)',
  '#6ee7b7': 'var(--mf-pal-emerald-text)',
};

/** The theme-aware CSS value for a stored colour; other colours come back unchanged. */
export function themedColor(color: string): string {
  return THEMED_COLORS[color.trim().toLowerCase()] ?? color;
}

/**
 * Convert hex color to rgba with opacity. Default and palette colours become theme variables.
 */
export function hexToRgba(hex: string, opacity: number): string {
  const themed = THEMED_COLORS[hex.trim().toLowerCase()];
  if (themed) return opacity >= 1 ? themed : `color-mix(in srgb, ${themed} ${Math.round(opacity * 100)}%, transparent)`;
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = parseInt(result[1], 16);
    const g = parseInt(result[2], 16);
    const b = parseInt(result[3], 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }
  return hex;
}

/**
 * Darken a color by percentage
 */
export function darkenColor(hex: string, percent: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = Math.max(0, Math.floor(parseInt(result[1], 16) * (1 - percent / 100)));
    const g = Math.max(0, Math.floor(parseInt(result[2], 16) * (1 - percent / 100)));
    const b = Math.max(0, Math.floor(parseInt(result[3], 16) * (1 - percent / 100)));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
  return hex;
}

/**
 * Lighten a color by percentage
 */
export function lightenColor(hex: string, percent: number): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    const r = Math.min(255, Math.floor(parseInt(result[1], 16) + (255 - parseInt(result[1], 16)) * percent / 100));
    const g = Math.min(255, Math.floor(parseInt(result[2], 16) + (255 - parseInt(result[2], 16)) * percent / 100));
    const b = Math.min(255, Math.floor(parseInt(result[3], 16) + (255 - parseInt(result[3], 16)) * percent / 100));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
  return hex;
}

// ============================================================================
// STYLE EXTRACTORS
// ============================================================================

import type { BaseNodeData } from '$lib/types';

export interface NodeStyleProps {
  borderWidth: number;
  borderStyle: string;
  borderRadius: number;
  bgOpacity: number;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
}

/**
 * Extract style properties from node data
 * Used by all nodes to compute consistent styling
 */
export function getNodeStyles(data: BaseNodeData, defaultColor = '#1a1d21'): NodeStyleProps {
  const borderWidth = (data.borderWidth as number) ?? 1;
  const borderStyle = (data.borderStyle as string) ?? 'solid';
  const borderRadius = (data.borderRadius as number) ?? 4;
  const bgOpacity = (data.bgOpacity as number) ?? 1;
  const baseColor = data.color || defaultColor;
  
  return {
    borderWidth,
    borderStyle,
    borderRadius,
    bgOpacity,
    backgroundColor: hexToRgba(baseColor, bgOpacity),
    borderColor: themedColor((data.borderColor as string) || '#333'),
    textColor: themedColor((data.textColor as string) || '#e0e0e0'),
  };
}

/**
 * Generate inline style string from style props
 */
export function nodeStyleToString(styles: NodeStyleProps): string {
  return `
    background: ${styles.backgroundColor};
    border-color: ${styles.borderColor};
    border-width: ${styles.borderWidth}px;
    border-style: ${styles.borderStyle};
    border-radius: ${styles.borderRadius}px;
    color: ${styles.textColor};
  `.trim();
}

// ============================================================================
// NODE SIZE DEFAULTS - Re-exported from plugin registry
// ============================================================================

export { 
  type NodeDimensions,
} from '$lib/kernel/registries/node-registry';

import { nodeRegistry, type NodeDimensions } from '$lib/kernel/registries/node-registry';

export function getNodeDimensions(type: string): NodeDimensions {
  return nodeRegistry.getDimensions(type);
}

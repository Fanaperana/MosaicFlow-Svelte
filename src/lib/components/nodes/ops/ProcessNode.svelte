<!--
  Process: one process of an operational map, as a wide card. Title bar with icon and status,
  purpose, tools (with their logos) and owner, then side-by-side columns of steps and document links.
  Enter in a step adds the next one; Backspace on an empty step removes it.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import { Link2, Plus, User, X } from 'lucide-svelte';
  import {
    faviconUrl, linkFromInput, OPS_STATUSES, OPS_STATUS_LABELS, parseOpsProcess, toolFromInput,
    type OpsColumn, type OpsStatus,
  } from '@mosaicflow/vault-core';
  import NodeWrapper from '../_shared/NodeWrapper.svelte';
  import * as DropdownMenu from '$lib/components/ui/dropdown-menu';
  import { workspace } from '$lib/stores/workspace.svelte';
  import { openExternal } from '$lib/utils';
  import type { BaseNodeData } from '$lib/types';
  import { opsIcon } from './icons';
  import { autosize } from './autosize';
  import './ops.css';

  const MAX_COLUMNS = 4;
  // Theme colours as [ink, tint]; the theme has no --gray ink, so "not documented" uses muted text.
  const STATUS_TONE: Record<OpsStatus, [string, string]> = {
    undocumented: ['var(--muted-foreground)', 'var(--gray-soft)'],
    draft: ['var(--amber)', 'var(--amber-soft)'],
    'in-place': ['var(--green)', 'var(--green-soft)'],
    'needs-work': ['var(--red)', 'var(--red-soft)'],
  };

  let { data, selected, id }: NodeProps<Node<BaseNodeData, 'opsProcess'>> = $props();

  const p = $derived(parseOpsProcess(data));
  const Icon = $derived(opsIcon(p.icon));
  const hueVar = $derived(p.hue === 'gray' ? 'var(--muted-foreground)' : `var(--${p.hue})`);
  const hueSoft = $derived(`var(--${p.hue}-soft)`);

  let root = $state<HTMLDivElement>();
  let addingTool = $state(false);
  let addingLink = $state(false);
  let linkError = $state(false);
  let failedLogos = $state<Record<string, boolean>>({});

  const set = (patch: Record<string, unknown>) => workspace.updateNodeData(id, patch);
  const value = (e: Event) => (e.target as HTMLInputElement | HTMLTextAreaElement).value;

  function setColumns(columns: OpsColumn[]) {
    set({ columns });
  }

  function patchColumn(colId: string, patch: Partial<OpsColumn>) {
    setColumns(p.columns.map((c) => (c.id === colId ? { ...c, ...patch } : c)));
  }

  async function focusStep(colId: string, index: number) {
    await tick();
    const input = root?.querySelector<HTMLInputElement>(`input[data-col="${colId}"][data-step="${index}"]`);
    input?.focus();
    input?.setSelectionRange(input.value.length, input.value.length);
  }

  function insertStep(col: OpsColumn, at: number) {
    patchColumn(col.id, { items: [...col.items.slice(0, at), '', ...col.items.slice(at)] });
    focusStep(col.id, at);
  }

  function stepKey(e: KeyboardEvent, col: OpsColumn, index: number) {
    if (e.key === 'Enter') {
      e.preventDefault();
      insertStep(col, index + 1);
    } else if (e.key === 'Backspace' && col.items[index] === '') {
      e.preventDefault();
      patchColumn(col.id, { items: col.items.filter((_, i) => i !== index) });
      if (index > 0) focusStep(col.id, index - 1);
    } else if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault();
      focusStep(col.id, index - 1);
    } else if (e.key === 'ArrowDown' && index < col.items.length - 1) {
      e.preventDefault();
      focusStep(col.id, index + 1);
    }
  }

  function addColumn() {
    if (p.columns.length >= MAX_COLUMNS) return;
    setColumns([...p.columns, { id: crypto.randomUUID(), heading: '', items: [] }]);
  }

  function addTool(e: KeyboardEvent) {
    if (e.key === 'Escape') addingTool = false;
    if (e.key !== 'Enter') return;
    const tool = toolFromInput(value(e));
    if (tool) set({ tools: [...p.tools, tool] });
    addingTool = false;
  }

  function addLink(e: KeyboardEvent) {
    if (e.key === 'Escape') addingLink = false;
    if (e.key !== 'Enter') return;
    const link = linkFromInput(value(e));
    if (!link) {
      linkError = true;
      return;
    }
    set({ links: [...p.links, link] });
    addingLink = false;
  }

  function focusOnMount(el: HTMLInputElement) {
    el.focus();
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="opsProcess">
  <div class="ops-block process" style="--hue: {hueVar}; --hue-soft: {hueSoft}" bind:this={root}>
    <div class="ops-bar">
      <Icon size={15} strokeWidth={2} />
      <input class="ops-field title nodrag" value={data.title} placeholder="Process" aria-label="Process name" oninput={(e) => set({ title: value(e) })} />
      <DropdownMenu.Root>
        <DropdownMenu.Trigger class="status nodrag" style="--tone: {STATUS_TONE[p.status][0]}; --tone-soft: {STATUS_TONE[p.status][1]}">
          {OPS_STATUS_LABELS[p.status]}
        </DropdownMenu.Trigger>
        <DropdownMenu.Content align="end" class="min-w-[9rem]">
          {#each OPS_STATUSES as s (s)}
            <DropdownMenu.Item onclick={() => set({ status: s })}>
              <span class="status-dot" style="background: {STATUS_TONE[s][0]}"></span>{OPS_STATUS_LABELS[s]}
            </DropdownMenu.Item>
          {/each}
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </div>

    <div class="body">
      <textarea
        class="ops-field purpose nodrag"
        rows="1"
        use:autosize
        value={p.purpose}
        placeholder="What this process is for"
        aria-label="Purpose"
        oninput={(e) => set({ purpose: value(e) })}
      ></textarea>

      <div class="meta">
        <div class="tools">
          {#each p.tools as tool, i (i)}
            <span class="tool" title={tool.domain ?? tool.name}>
              {#if tool.domain && !failedLogos[tool.domain]}
                <img src={faviconUrl(tool.domain)} alt="" width="14" height="14" loading="lazy" referrerpolicy="no-referrer"
                  onerror={() => (failedLogos = { ...failedLogos, [tool.domain!]: true })} />
              {:else}
                <span class="initial">{tool.name.charAt(0).toUpperCase()}</span>
              {/if}
              {tool.name}
              <button class="chip-x nodrag" aria-label="Remove {tool.name}" onclick={() => set({ tools: p.tools.filter((_, j) => j !== i) })}><X size={11} /></button>
            </span>
          {/each}
          {#if addingTool}
            <input class="ops-field tool-input nodrag" placeholder="Tool name or website" use:focusOnMount onkeydown={addTool} onblur={() => (addingTool = false)} />
          {:else}
            <button class="ops-ghost-btn nodrag" onclick={() => (addingTool = true)}><Plus size={12} />Tool</button>
          {/if}
        </div>
        <label class="owner">
          <User size={13} />
          <input class="ops-field nodrag" value={p.owner} placeholder="Owner" aria-label="Owner" oninput={(e) => set({ owner: value(e) })} />
        </label>
      </div>

      <div class="columns" style="grid-template-columns: repeat({Math.max(p.columns.length, 1)}, minmax(0, 1fr))">
        {#each p.columns as col (col.id)}
          <div class="column">
            <div class="col-head">
              <input class="ops-field ops-label heading nodrag" value={col.heading} placeholder="Heading" aria-label="Column heading"
                oninput={(e) => patchColumn(col.id, { heading: value(e) })} />
              {#if !col.heading && col.items.every((s) => !s)}
                <button class="chip-x nodrag" aria-label="Remove column" onclick={() => setColumns(p.columns.filter((c) => c.id !== col.id))}><X size={11} /></button>
              {/if}
            </div>
            <ul>
              {#each col.items as step, i (i)}
                <li>
                  <input class="ops-field step nodrag" data-col={col.id} data-step={i} value={step} placeholder="Step"
                    oninput={(e) => patchColumn(col.id, { items: col.items.map((s, j) => (j === i ? value(e) : s)) })}
                    onkeydown={(e) => stepKey(e, col, i)} />
                </li>
              {/each}
            </ul>
            <button class="add-step nodrag" onclick={() => insertStep(col, col.items.length)}><Plus size={12} />Add a step</button>
          </div>
        {:else}
          <button class="ops-ghost-btn nodrag" onclick={addColumn}><Plus size={12} />Column</button>
        {/each}
      </div>
      {#if p.columns.length > 0 && p.columns.length < MAX_COLUMNS}
        <button class="add-col nodrag" onclick={addColumn} title="Add a column"><Plus size={12} />Column</button>
      {/if}

      <div class="links">
        {#each p.links as link, i (i)}
          <span class="link">
            <button class="link-open nodrag" data-nav title={link.url} onclick={() => openExternal(link.url)}><Link2 size={12} />{link.label}</button>
            <button class="chip-x nodrag" aria-label="Remove link" onclick={() => set({ links: p.links.filter((_, j) => j !== i) })}><X size={11} /></button>
          </span>
        {/each}
        {#if addingLink}
          <input class="ops-field link-input nodrag" class:error={linkError} placeholder="Paste a link, or: Label https://…" use:focusOnMount
            oninput={() => (linkError = false)} onkeydown={addLink} onblur={() => { addingLink = false; linkError = false; }} />
        {:else}
          <button class="ops-ghost-btn nodrag" onclick={() => (addingLink = true)}><Link2 size={12} />Link a document</button>
        {/if}
      </div>
    </div>
  </div>
</NodeWrapper>

<style>
  .title {
    flex: 1;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--foreground);
  }

  :global(.status) {
    flex-shrink: 0;
    height: 20px;
    padding: 0 8px;
    border: none;
    border-radius: 999px;
    background: var(--tone-soft);
    color: var(--tone);
    font: inherit;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
  }

  .status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px var(--ops-pad) 12px;
  }

  .purpose {
    color: var(--muted-foreground);
    line-height: 1.45;
    overflow: hidden;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 5px;
    flex: 1;
    min-width: 0;
  }

  .tool {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 22px;
    padding: 0 4px 0 6px;
    border: 1px solid var(--border);
    border-radius: 6px;
    background: var(--card);
    font-size: 12px;
  }

  .tool img {
    border-radius: 3px;
  }

  .initial {
    display: grid;
    place-items: center;
    width: 14px;
    height: 14px;
    border-radius: 3px;
    background: var(--hue-soft);
    color: var(--hue);
    font-size: 9px;
    font-weight: 700;
  }

  .chip-x {
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    padding: 0;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--faint);
    cursor: pointer;
    opacity: 0;
  }

  .tool:hover .chip-x,
  .link:hover .chip-x,
  .col-head:hover .chip-x {
    opacity: 1;
  }

  .chip-x:hover {
    background: var(--hover);
    color: var(--foreground);
  }

  .tool-input {
    width: 170px;
    height: 22px;
  }

  .owner {
    display: flex;
    align-items: center;
    gap: 4px;
    width: 170px;
    flex-shrink: 0;
    color: var(--muted-foreground);
  }

  .owner input {
    flex: 1;
    color: var(--foreground);
  }

  .columns {
    display: grid;
    gap: 14px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }

  .column {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .col-head {
    display: flex;
    align-items: center;
  }

  .heading {
    flex: 1;
  }

  ul {
    margin: 0;
    padding: 0 0 0 14px;
    list-style: disc;
  }

  li::marker {
    color: var(--hue);
  }

  .step {
    width: 100%;
    line-height: 1.5;
  }

  .add-step,
  .add-col {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    align-self: flex-start;
    height: 22px;
    padding: 0 4px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--faint);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
  }

  .add-step:hover,
  .add-col:hover {
    background: var(--hover);
    color: var(--foreground);
  }

  .add-col {
    margin-top: -4px;
  }

  .links {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }

  .link {
    display: inline-flex;
    align-items: center;
  }

  .link-open {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 22px;
    padding: 0 4px;
    border: none;
    border-radius: 4px;
    background: transparent;
    color: var(--blue);
    font: inherit;
    font-size: 12px;
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
  }

  .link-open:hover {
    background: var(--blue-soft);
  }

  .link-input {
    flex: 1;
    min-width: 220px;
    height: 22px;
  }

  .link-input.error {
    border-color: var(--red);
  }
</style>

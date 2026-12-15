<!--
  Area: the head of a column in an operational map. Names the area and holds its objective,
  owner, key metric and target; can open the page with the area's detailed map.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import { ArrowUpRight } from 'lucide-svelte';
  import { parseOpsArea } from '@mosaicflow/vault-core';
  import NodeWrapper from '../_shared/NodeWrapper.svelte';
  import { workspace } from '$lib/stores/workspace.svelte';
  import { vaultStore } from '$lib/stores/vault.svelte';
  import type { BaseNodeData } from '$lib/types';
  import { opsIcon } from './icons';
  import { autosize } from './autosize';
  import './ops.css';

  let { data, selected, id }: NodeProps<Node<BaseNodeData, 'opsArea'>> = $props();

  const area = $derived(parseOpsArea(data));
  const Icon = $derived(opsIcon(area.icon));
  const target = $derived(area.page ? vaultStore.canvases.find((c) => c.name === area.page) : undefined);
  const hueVar = $derived(area.hue === 'gray' ? 'var(--muted-foreground)' : `var(--${area.hue})`);
  const hueSoft = $derived(`var(--${area.hue}-soft)`);

  const set = (patch: Record<string, unknown>) => workspace.updateNodeData(id, patch);
  const value = (e: Event) => (e.target as HTMLInputElement | HTMLTextAreaElement).value;
</script>

<NodeWrapper {data} {selected} {id} nodeType="opsArea">
  <div class="ops-block area" style="--hue: {hueVar}; --hue-soft: {hueSoft}">
    <div class="ops-bar head">
      <Icon size={16} strokeWidth={2} />
      <input class="ops-field name nodrag" value={data.title} placeholder="Area" aria-label="Area name" oninput={(e) => set({ title: value(e) })} />
      {#if target}
        <button class="open nodrag" data-nav onclick={() => vaultStore.openCanvas(target)} title="Open {target.name}">
          Open map <ArrowUpRight size={13} />
        </button>
      {/if}
    </div>
    <div class="body">
      <span class="ops-label">Objective</span>
      <textarea
        class="ops-field objective nodrag"
        rows="1"
        use:autosize
        value={area.objective}
        placeholder="What this area must achieve"
        aria-label="Objective"
        oninput={(e) => set({ objective: value(e) })}
      ></textarea>
      <div class="facts">
        {#each [['owner', 'Owner', 'Who is accountable'], ['metric', 'Key metric', 'How it is measured'], ['target', 'Target', 'The number to reach']] as [key, label, hint] (key)}
          <label class="fact">
            <span class="ops-label">{label}</span>
            <input class="ops-field nodrag" value={area[key as 'owner' | 'metric' | 'target']} placeholder={hint} oninput={(e) => set({ [key]: value(e) })} />
          </label>
        {/each}
      </div>
    </div>
  </div>
</NodeWrapper>

<style>
  .head {
    min-height: 44px;
  }

  .name {
    flex: 1;
    font-family: var(--mf-font-heading);
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: var(--hue);
  }

  .open {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 24px;
    padding: 0 8px;
    border: 1px solid color-mix(in srgb, var(--hue) 40%, transparent);
    border-radius: 6px;
    background: var(--card);
    color: var(--hue);
    font: inherit;
    font-size: 12px;
    cursor: pointer;
    flex-shrink: 0;
  }

  .open:hover {
    background: var(--hue-soft);
  }

  .body {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 10px var(--ops-pad) 12px;
  }

  .objective {
    font-size: 13.5px;
    line-height: 1.45;
    overflow: hidden;
  }

  .facts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--border);
  }

  .fact {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }
</style>

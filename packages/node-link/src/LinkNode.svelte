<!--
  LinkNode - Content Category
  
  Web URLs with descriptions and preview.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { LinkNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Link, ExternalLink } from 'lucide-svelte';
  import { NodeWrapper, NodeField, openExternal } from '@mosaicflow/node-sdk';

  type LinkNodeType = Node<LinkNodeData, 'link'>;

  let { data, selected, id }: NodeProps<LinkNodeType> = $props();

  const displayUrl = $derived(() => {
    try {
      const parsed = new URL(data.url || '');
      return parsed.hostname;
    } catch {
      return data.url || 'No URL';
    }
  });

  function updateField(field: keyof LinkNodeData, value: string) {
    workspace.updateNodeData(id, { [field]: value });
  }

  function openLink() {
    if (data.url) {
      openExternal(data.url);
    }
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="link">
  {#snippet header()}
    <span class="node-icon"><Link size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  {#snippet headerActions()}
    {#if data.url}
      <button class="node-action-btn primary" data-nav onclick={openLink} title="Open link">
        <ExternalLink size={14} strokeWidth={1.5} />
      </button>
    {/if}
  {/snippet}
  
  <NodeField 
    label="URL"
    type="url"
    value={data.url || ''}
    placeholder="https://..."
    oninput={(v) => updateField('url', v)}
  />
  
  <NodeField 
    label="Description"
    value={data.description || ''}
    placeholder="Link description..."
    oninput={(v) => updateField('description', v)}
  />
  
  {#if data.url}
    <div class="link-preview">
      <span class="link-display">{displayUrl()}</span>
    </div>
  {/if}
</NodeWrapper>

<style>
  .link-preview {
    margin-top: 8px;
    padding: 6px 8px;
    background: color-mix(in srgb, var(--mf-accent) 10%, transparent);
    border-radius: 4px;
    font-size: 11px;
  }

  .link-display {
    color: var(--blue);
  }
</style>

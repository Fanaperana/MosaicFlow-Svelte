<!--
  LinkListNode - Utility Category
  
  Curated collection of links.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { LinkListNodeData, LinkItem } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { List, Plus, Trash2, ExternalLink, GripVertical } from 'lucide-svelte';
  import { NodeWrapper, openExternal } from '@mosaicflow/node-sdk';

  type LinkListNodeType = Node<LinkListNodeData, 'linkList'>;

  let { data, selected, id }: NodeProps<LinkListNodeType> = $props();
  
  let links = $derived<LinkItem[]>(data.links || []);

  function addLink() {
    const newLinks = [...links, { id: crypto.randomUUID(), url: '', label: '' }];
    workspace.updateNodeData(id, { links: newLinks });
  }

  function updateLink(index: number, field: 'url' | 'label', value: string) {
    const newLinks = [...links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    workspace.updateNodeData(id, { links: newLinks });
  }

  function removeLink(index: number) {
    const newLinks = links.filter((_, i) => i !== index);
    workspace.updateNodeData(id, { links: newLinks });
  }

  function openLink(url: string) {
    if (url) {
      openExternal(url);
    }
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="linkList" class="link-list-node">
  {#snippet header()}
    <span class="node-icon"><List size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  {#snippet headerActions()}
    <button class="node-action-btn" onclick={addLink} title="Add link">
      <Plus size={14} strokeWidth={1.5} />
    </button>
  {/snippet}
  
  <div class="links-container">
    {#if links.length === 0}
      <div class="empty-state">
        No links yet. Click + to add one.
      </div>
    {:else}
      {#each links as link, i (link.id)}
        <div class="link-item">
          <div class="link-grip">
            <GripVertical size={12} />
          </div>
          <div class="link-fields">
            <input
              type="text"
              class="link-label-input nodrag"
              value={link.label}
              placeholder="Label"
              oninput={(e) => updateLink(i, 'label', (e.target as HTMLInputElement).value)}
            />
            <input
              type="url"
              class="link-url-input nodrag"
              value={link.url}
              placeholder="https://..."
              oninput={(e) => updateLink(i, 'url', (e.target as HTMLInputElement).value)}
            />
          </div>
          <div class="link-actions">
            {#if link.url}
              <button class="link-action-btn" data-nav onclick={() => openLink(link.url)}>
                <ExternalLink size={12} />
              </button>
            {/if}
            <button class="link-action-btn danger" onclick={() => removeLink(i)}>
              <Trash2 size={12} />
            </button>
          </div>
        </div>
      {/each}
    {/if}
  </div>
  
  {#if links.length > 0}
    <div class="link-count">
      {links.length} link{links.length !== 1 ? 's' : ''}
    </div>
  {/if}
</NodeWrapper>

<style>
  .links-container {
    display: flex;
    flex-direction: column;
    gap: 6px;
    overflow: hidden;
  }

  .empty-state {
    padding: 16px;
    text-align: center;
    color: var(--faint);
    font-size: 11px;
    border: 1px dashed var(--mf-border-strong);
    border-radius: 4px;
  }

  .link-item {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 6px;
    background: color-mix(in srgb, var(--foreground) 2%, transparent);
    border-radius: 4px;
  }

  .link-grip {
    color: var(--faint);
    cursor: grab;
    padding-top: 4px;
  }

  .link-fields {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .link-label-input,
  .link-url-input {
    width: 100%;
    padding: 4px 8px;
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 3px;
    color: var(--foreground);
    font-size: 11px;
    outline: none;
  }

  .link-label-input:focus,
  .link-url-input:focus {
    border-color: var(--mf-accent);
  }

  .link-url-input {
    font-family: monospace;
    font-size: 10px;
    color: var(--blue);
  }

  .link-actions {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .link-action-btn {
    padding: 4px;
    background: transparent;
    border: 1px solid var(--mf-border-strong);
    border-radius: 3px;
    color: var(--muted-foreground);
    cursor: pointer;
  }

  .link-action-btn:hover {
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    color: var(--foreground);
  }

  .link-action-btn.danger:hover {
    background: color-mix(in srgb, var(--red) 10%, transparent);
    border-color: color-mix(in srgb, var(--red) 30%, transparent);
    color: var(--red);
  }

  .link-count {
    margin-top: 8px;
    font-size: 10px;
    color: var(--faint);
    text-align: right;
  }
</style>

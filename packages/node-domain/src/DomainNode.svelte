<!--
  DomainNode - Data Category
  
  Domain/IP information for data reference.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { DomainNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Globe, Shield, Server, Clock } from 'lucide-svelte';
  import { NodeWrapper, NodeField } from '@mosaicflow/node-sdk';

  type DomainNodeType = Node<DomainNodeData, 'domain'>;

  let { data, selected, id }: NodeProps<DomainNodeType> = $props();

  function updateField(field: keyof DomainNodeData, value: string) {
    workspace.updateNodeData(id, { [field]: value });
  }

  const isSecure = $derived(data.protocol === 'https');
</script>

<NodeWrapper {data} {selected} {id} nodeType="domain" class="domain-node">
  {#snippet header()}
    <span class="node-icon"><Globe size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.domain || data.title}</span>
  {/snippet}
  
  <div class="domain-status" class:secure={isSecure}>
    <Shield size={12} strokeWidth={1.5} />
    <span>{isSecure ? 'HTTPS' : 'HTTP'}</span>
  </div>
  
  <NodeField 
    label="Domain"
    value={data.domain || ''}
    placeholder="example.com"
    oninput={(v) => updateField('domain', v)}
  />
  
  <div class="domain-details">
    {#if data.ip}
      <div class="detail-item">
        <Server size={12} strokeWidth={1.5} />
        <span>IP: {data.ip}</span>
      </div>
    {/if}
    {#if data.registrar}
      <div class="detail-item">
        <span>Registrar: {data.registrar}</span>
      </div>
    {/if}
    {#if data.created}
      <div class="detail-item">
        <Clock size={12} strokeWidth={1.5} />
        <span>Created: {data.created}</span>
      </div>
    {/if}
    {#if data.expires}
      <div class="detail-item">
        <Clock size={12} strokeWidth={1.5} />
        <span>Expires: {data.expires}</span>
      </div>
    {/if}
  </div>
  
  {#if data.nameservers && data.nameservers.length > 0}
    <div class="nameservers">
      <span class="label">Nameservers</span>
      {#each data.nameservers as ns, i (i)}
        <span class="ns-item">{ns}</span>
      {/each}
    </div>
  {/if}
</NodeWrapper>

<style>
  .domain-status {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    background: color-mix(in srgb, var(--red) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--red) 30%, transparent);
    border-radius: 4px;
    font-size: 10px;
    color: var(--red);
    margin-bottom: 8px;
  }

  .domain-status.secure {
    background: color-mix(in srgb, var(--green) 10%, transparent);
    border-color: color-mix(in srgb, var(--green) 30%, transparent);
    color: var(--green);
  }

  .domain-details {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 8px;
    font-size: 11px;
    color: var(--muted-foreground);
  }

  .detail-item {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .nameservers {
    margin-top: 8px;
    padding: 8px;
    background: color-mix(in srgb, var(--foreground) 2%, transparent);
    border-radius: 4px;
  }

  .nameservers .label {
    display: block;
    font-size: 10px;
    color: var(--faint);
    margin-bottom: 4px;
  }

  .ns-item {
    display: block;
    font-size: 11px;
    font-family: monospace;
    color: var(--blue);
  }
</style>

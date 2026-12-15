<!--
  ActionNode - Utility Category
  
  Action item/task with status.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { ActionNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Zap, CheckCircle, Circle, Clock, XCircle } from 'lucide-svelte';
  import { NodeWrapper, NodeField } from '@mosaicflow/node-sdk';

  type ActionNodeType = Node<ActionNodeData, 'action'>;

  let { data, selected, id }: NodeProps<ActionNodeType> = $props();

  const statuses = [
    { value: 'pending', label: 'Pending', icon: Circle, color: '#888' },
    { value: 'in-progress', label: 'In Progress', icon: Clock, color: '#f59e0b' },
    { value: 'completed', label: 'Completed', icon: CheckCircle, color: '#22c55e' },
    { value: 'cancelled', label: 'Cancelled', icon: XCircle, color: '#ef4444' },
  ];

  const priorities = ['low', 'medium', 'high', 'critical'];

  function updateField(field: keyof ActionNodeData, value: string) {
    workspace.updateNodeData(id, { [field]: value });
  }

  function toggleStatus() {
    const currentIdx = statuses.findIndex(s => s.value === (data.status || 'pending'));
    const nextIdx = (currentIdx + 1) % statuses.length;
    workspace.updateNodeData(id, { status: statuses[nextIdx].value });
  }

  const currentStatus = $derived(statuses.find(s => s.value === (data.status || 'pending')) || statuses[0]);
  
  // Current status icon for rendering
  const StatusIcon = $derived(currentStatus.icon);
</script>

<NodeWrapper {data} {selected} {id} nodeType="action" class="action-node">
  {#snippet header()}
    <span class="node-icon"><Zap size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  {#snippet headerActions()}
    <button 
      class="status-toggle nodrag" 
      onclick={toggleStatus}
      style="color: {currentStatus.color}"
      title="Toggle status"
    >
      <StatusIcon size={14} strokeWidth={1.5} />
    </button>
  {/snippet}
  
  <div class="status-badge" style="--status-color: {currentStatus.color}">
    <StatusIcon size={12} />
    <span>{currentStatus.label}</span>
  </div>
  
  <NodeField 
    label="Action"
    value={data.action || ''}
    placeholder="What needs to be done?"
    oninput={(v) => updateField('action', v)}
  />
  
  <div class="priority-section">
    <span class="section-label">Priority</span>
    <div class="priority-options">
      {#each priorities as priority (priority)}
        <button
          class="priority-btn nodrag"
          class:selected={data.priority === priority}
          onclick={() => updateField('priority', priority)}
        >
          {priority}
        </button>
      {/each}
    </div>
  </div>
  
  {#if data.assignee}
    <div class="assignee">
      <span class="label">Assignee:</span>
      <span class="value">{data.assignee}</span>
    </div>
  {/if}
  
  {#if data.dueDate}
    <div class="due-date">
      <Clock size={11} />
      <span>Due: {data.dueDate}</span>
    </div>
  {/if}
  
  {#if data.notes}
    <div class="action-notes">{data.notes}</div>
  {/if}
</NodeWrapper>

<style>
  .status-toggle {
    background: transparent;
    border: none;
    cursor: pointer;
    padding: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .status-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    background: color-mix(in srgb, var(--foreground) 3%, transparent);
    border: 1px solid color-mix(in srgb, var(--foreground) 10%, transparent);
    border-radius: 4px;
    font-size: 11px;
    color: var(--status-color);
    margin-bottom: 10px;
  }

  .priority-section {
    margin-top: 10px;
  }

  .section-label {
    display: block;
    font-size: 10px;
    color: var(--muted-foreground);
    margin-bottom: 6px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .priority-options {
    display: flex;
    gap: 4px;
  }

  .priority-btn {
    flex: 1;
    padding: 6px 8px;
    background: color-mix(in srgb, var(--foreground) 3%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 4px;
    color: var(--muted-foreground);
    font-size: 10px;
    text-transform: capitalize;
    cursor: pointer;
    transition: all 0.15s ease;
  }

  .priority-btn:hover {
    background: color-mix(in srgb, var(--foreground) 6%, transparent);
    border-color: var(--mf-border-strong);
  }

  .priority-btn.selected {
    background: color-mix(in srgb, var(--mf-accent) 10%, transparent);
    border-color: var(--mf-accent);
    color: var(--blue);
  }

  .assignee {
    margin-top: 10px;
    font-size: 11px;
    color: var(--muted-foreground);
  }

  .assignee .label {
    color: var(--faint);
  }

  .due-date {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    font-size: 10px;
    color: var(--amber);
  }

  .action-notes {
    margin-top: 10px;
    padding: 8px;
    background: color-mix(in srgb, var(--foreground) 2%, transparent);
    border-radius: 4px;
    font-size: 11px;
    color: var(--muted-foreground);
    line-height: 1.4;
  }
</style>

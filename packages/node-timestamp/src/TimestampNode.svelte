<!--
  TimestampNode - Entity Category
  
  Compact, live-updating date/time display.
-->
<script lang="ts">
  import { NodeResizer, Handle, Position, type NodeProps, type Node } from '@xyflow/svelte';
  import type { TimestampNodeData } from './types';
  import { Clock } from 'lucide-svelte';
  import { onMount, onDestroy } from 'svelte';
  import { hexToRgba, themedColor } from '@mosaicflow/node-sdk';
  import { NodeFloatingToolbar } from '@mosaicflow/node-sdk';
  import { workspace } from '@mosaicflow/node-sdk/store';

  type TimestampNodeType = Node<TimestampNodeData, 'timestamp'>;

  let { id, data, selected }: NodeProps<TimestampNodeType> = $props();

  let currentTime = $state(new Date());
  let interval: ReturnType<typeof setInterval>;

  // Custom timestamp support - if set, use it instead of live time
  const customTimestamp = $derived(data.customTimestamp);
  const displayTime = $derived(customTimestamp ? new Date(customTimestamp) : currentTime);

  // Display options - defaults to compact view
  const showTitle = $derived(data.showHeader ?? false);
  const multiLine = $derived((data as { multiLine?: boolean }).multiLine ?? false);

  // Date/time component toggles
  const showMonth = $derived(data.showMonth ?? true);
  const showYear = $derived(data.showYear ?? false);
  const showDayOfWeek = $derived(data.showDayOfWeek ?? false);
  const showDay = $derived(data.showDay ?? true);
  const showHour = $derived(data.showHour ?? true);
  const showMinute = $derived(data.showMinute ?? true);
  const showSecond = $derived(data.showSecond ?? false);
  const showMillisecond = $derived(data.showMillisecond ?? false);
  const use24HourFormat = $derived(data.use24HourFormat ?? false); // Default to 12-hour with AM/PM

  // Colors
  const textColor = $derived(themedColor(data.textColor ?? '#e0e0e0'));
  const bgColor = $derived(data.color ?? '#1a1d21');
  const borderColor = $derived(themedColor(data.borderColor ?? '#333'));

  // Border styling
  const borderWidth = $derived((data.borderWidth as number) ?? 1);
  const borderStyle = $derived((data.borderStyle as string) ?? 'solid');
  const borderRadius = $derived((data.borderRadius as number) ?? 4);
  const bgOpacity = $derived((data.bgOpacity as number) ?? 1);

  // Compute background with opacity
  const backgroundColor = $derived(hexToRgba(bgColor, bgOpacity));

  onMount(() => {
    // Only update live time if not using custom timestamp
    if (!customTimestamp) {
      const updateInterval = showMillisecond ? 100 : 1000;
      interval = setInterval(() => {
        currentTime = new Date();
      }, updateInterval);
    }
  });

  onDestroy(() => {
    if (interval) clearInterval(interval);
  });

  // Format date parts
  const dateParts = $derived.by(() => {
    const parts: string[] = [];
    if (showDayOfWeek) parts.push(displayTime.toLocaleDateString('en-US', { weekday: 'short' }));
    if (showMonth) parts.push(displayTime.toLocaleDateString('en-US', { month: 'short' }));
    if (showDay) parts.push(displayTime.getDate().toString());
    if (showYear) parts.push(displayTime.getFullYear().toString());
    return parts.join(' ');
  });

  // Format time parts
  const timeParts = $derived.by(() => {
    if (!showHour && !showMinute && !showSecond) return '';
    
    const hours = displayTime.getHours();
    const minutes = displayTime.getMinutes();
    const seconds = displayTime.getSeconds();
    const milliseconds = displayTime.getMilliseconds();
    
    let hourDisplay: string;
    let ampm = '';
    
    if (use24HourFormat) {
      // 24-hour / military time
      hourDisplay = hours.toString().padStart(2, '0');
    } else {
      // 12-hour format with AM/PM
      const hour12 = hours % 12 || 12; // Convert 0 to 12
      hourDisplay = hour12.toString().padStart(2, '0');
      ampm = hours >= 12 ? ' PM' : ' AM';
    }
    
    const parts: string[] = [];
    if (showHour) parts.push(hourDisplay);
    if (showMinute) parts.push(minutes.toString().padStart(2, '0'));
    if (showSecond) parts.push(seconds.toString().padStart(2, '0'));
    
    let timeStr = parts.join(':');
    if (showMillisecond) timeStr += '.' + milliseconds.toString().padStart(3, '0');
    if (showHour && !use24HourFormat) timeStr += ampm;
    
    return timeStr;
  });

  // Single line format (default)
  const singleLineDisplay = $derived.by(() => {
    const parts: string[] = [];
    if (dateParts) parts.push(dateParts);
    if (timeParts) parts.push(timeParts);
    return parts.join(' • ');
  });

  const hasContent = $derived(dateParts || timeParts);

  function handleColorChange(newColor: string) {
    workspace.updateNodeData(id, { color: newColor });
  }
</script>

<NodeFloatingToolbar 
  nodeId={id} 
  selected={selected ?? false} 
  color={bgColor}
  onColorChange={handleColorChange}
/>

<NodeResizer
  minWidth={80}
  minHeight={28}
  isVisible={selected}
  lineStyle="border-color: var(--mf-accent)"
  handleStyle="background: var(--mf-accent); width: 8px; height: 8px; border-radius: 2px;"
/>

<div
  class="timestamp-node"
  class:selected
  class:multi-line={multiLine}
  style="
    background: {backgroundColor}; 
    border-color: {borderColor}; 
    border-width: {borderWidth}px;
    border-style: {borderStyle};
    border-radius: {borderRadius}px;
    color: {textColor};
  "
>
  <Handle type="target" position={Position.Top} id="top-target" />
  <Handle type="source" position={Position.Top} id="top-source" />
  <Handle type="target" position={Position.Left} id="left-target" />
  <Handle type="source" position={Position.Left} id="left-source" />

  {#if showTitle && data.title}
    <div class="node-title">
      <Clock size={12} />
      <span>{data.title}</span>
    </div>
  {/if}

  <div class="timestamp-display">
    {#if hasContent}
      {#if multiLine}
        {#if dateParts}
          <span class="date-part">{dateParts}</span>
        {/if}
        {#if timeParts}
          <span class="time-part">{timeParts}</span>
        {/if}
      {:else}
        <Clock size={14} class="icon" />
        <span class="single-line">{singleLineDisplay}</span>
      {/if}
    {:else}
      <span class="empty">No display</span>
    {/if}
  </div>

  <Handle type="target" position={Position.Bottom} id="bottom-target" />
  <Handle type="source" position={Position.Bottom} id="bottom-source" />
  <Handle type="target" position={Position.Right} id="right-target" />
  <Handle type="source" position={Position.Right} id="right-source" />
</div>

<style>
  .timestamp-node {
    padding: 6px 10px;
    min-width: 80px;
    min-height: 28px;
    width: 100%;
    height: 100%;
    font-family: var(--mf-font-mono);
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 4px;
  }

  .timestamp-node.selected:not(.customizing) {
    box-shadow: 0 0 0 1px var(--mf-accent);
  }

  .timestamp-node.multi-line {
    padding: 8px 12px;
  }

  .node-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    color: var(--muted-foreground);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    padding-bottom: 4px;
    border-bottom: 1px solid color-mix(in srgb, var(--foreground) 10%, transparent);
    margin-bottom: 2px;
  }

  .timestamp-display {
    display: flex;
    align-items: center;
    gap: 6px;
    font-variant-numeric: tabular-nums;
  }

  .timestamp-node.multi-line .timestamp-display {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  .timestamp-display :global(.icon) {
    color: var(--muted-foreground);
    flex-shrink: 0;
  }

  .single-line {
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
  }

  .date-part {
    font-size: 11px;
    opacity: 0.8;
  }

  .time-part {
    font-size: 16px;
    font-weight: 600;
  }

  .empty {
    color: var(--muted-foreground);
    font-size: 11px;
    font-style: italic;
  }

  .timestamp-node :global(.svelte-flow__handle) {
    width: 8px;
    height: 8px;
    background: var(--faint);
    border: 1px solid var(--mf-border-strong);
    border-radius: 2px;
  }

  .timestamp-node :global(.svelte-flow__handle:hover) {
    background: var(--mf-accent);
    border-color: var(--mf-accent);
  }
</style>

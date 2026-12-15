<!--
  SimpleTextNode - Content Category
  
  A minimal plain text node without markdown or rich formatting.
-->
<script lang="ts">
  import { NodeResizer, type NodeProps, type Node } from '@xyflow/svelte';
  import type { SimpleTextNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { autoFit, hexToRgba, themedColor } from '@mosaicflow/node-sdk';
  import { NodeFloatingToolbar, NodeHandles } from '@mosaicflow/node-sdk';

  type SimpleTextNodeType = Node<SimpleTextNodeData, 'simpleText'>;

  let { data, selected, id }: NodeProps<SimpleTextNodeType> = $props();
  
  let content = $derived(data.content || '');
  
  // Check if node is locked
  const isLocked = $derived(data.locked ?? false);

  // Border styling
  const borderWidth = $derived((data.borderWidth as number) ?? 0);
  const borderStyle = $derived((data.borderStyle as string) ?? 'none');
  const borderRadius = $derived((data.borderRadius as number) ?? 2);
  const bgOpacity = $derived((data.bgOpacity as number) ?? 0);
  
  // Text styling
  const textAlign = $derived((data.textAlign as string) ?? 'left');
  const fontSize = $derived((data.fontSize as number) ?? 14);

  function handleInput(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    content = target.value;
    workspace.updateNodeData(id, { content: target.value });
  }

  const nodeColor = $derived(data.color || '#1a1d21');
  const textColor = $derived(themedColor(data.textColor || '#e4e4e7'));
  const backgroundColor = $derived(hexToRgba(nodeColor, bgOpacity));

  function handleColorChange(newColor: string) {
    workspace.updateNodeData(id, { color: newColor });
  }
</script>

<NodeFloatingToolbar 
  nodeId={id} 
  selected={selected ?? false} 
  color={nodeColor}
  bgOpacity={bgOpacity}
  onColorChange={handleColorChange}
  onBgOpacityChange={(opacity) => workspace.updateNodeData(id, { bgOpacity: opacity })}
/>

{#if !isLocked}
  <NodeResizer 
    minWidth={60} 
    minHeight={24}
    isVisible={selected}
  />
{/if}

<NodeHandles nodeId={id} class="handle-style" />

<div 
  class="simple-text-node"
  class:selected
  style:background-color={backgroundColor}
  style:border-width="{borderWidth}px"
  style:border-style={borderStyle}
  style:border-color={themedColor(data.borderColor || '#27272a')}
  style:border-radius="{borderRadius}px"
  use:autoFit={{ id }}
>
  <textarea
    class="text-content"
    value={content}
    oninput={handleInput}
    placeholder="Type here..."
    disabled={isLocked}
    style:color={textColor}
    style:text-align={textAlign}
    style:font-size="{fontSize}px"
  ></textarea>
</div>

<style>
  .simple-text-node {
    width: 100%;
    height: 100%;
    min-width: 60px;
    min-height: 24px;
    display: flex;
  }

  .simple-text-node.selected {
    outline: 1px solid color-mix(in srgb, var(--mf-accent) 50%, transparent);
    outline-offset: 1px;
  }

  .text-content {
    width: 100%;
    height: 100%;
    background: transparent;
    border: none;
    outline: none;
    resize: none;
    font-family: inherit;
    font-size: 14px;
    line-height: 1.4;
    padding: 4px 6px;
  }

  .text-content::placeholder {
    color: var(--faint);
    opacity: 0.7;
  }

  .text-content:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }

  :global(.handle-style) {
    width: 8px;
    height: 8px;
    background: var(--mf-active);
    border: 1px solid var(--input);
  }

  :global(.handle-style:hover) {
    background: var(--mf-accent);
    border-color: var(--mf-accent);
  }
</style>

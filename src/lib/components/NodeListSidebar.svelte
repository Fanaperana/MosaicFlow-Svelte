<script lang="ts">
  import { workspace } from '$lib/stores/workspace.svelte';
  import { ChevronRight, ChevronDown, ChevronLeft, Search, FolderOpen, GripVertical } from 'lucide-svelte';
  import type { MosaicNode, NodeType } from '$lib/types';
  import { getIconComponent, nodeRegistry } from '$lib/kernel/registries/node-registry';
  import { useSvelteFlow } from '@xyflow/svelte';

  interface Props {
    isOpen: boolean;
    onClose: () => void;
  }

  let { isOpen, onClose }: Props = $props();
  
  const { fitView, setCenter } = useSvelteFlow();

  let searchQuery = $state('');
  let expandedGroups = $state<Set<string>>(new Set());
  let focusOnly = $state(false);
  let viewMode = $state<'story' | 'canvas'>('story');

  // Huge pages: render rows in pages of ROW_PAGE; the filter box still searches everything.
  const ROW_PAGE = 300;
  let rowLimit = $state(ROW_PAGE);
  $effect(() => {
    void searchQuery;
    void viewMode;
    rowLimit = ROW_PAGE;
  });

  // Story = authored data.order first, then everything else in reading order (rows top-to-bottom, left-to-right).
  // Nothing is computed while the sidebar is closed: it re-runs on every node change (each drag frame).
  const storyNodes = $derived.by(() => {
    if (!isOpen || viewMode !== 'story') return [];
    const query = searchQuery.toLowerCase();
    const items = workspace.nodes.filter(n => nodeRegistry.isConnectable(n.type));
    const byId = new Map(workspace.nodes.map(n => [n.id, n]));
    const pos = new Map(items.map(n => [n.id, getAbsolutePosition(n, byId)]));
    const order = (n: MosaicNode) => (typeof n.data.order === 'number' ? (n.data.order as number) : Infinity);
    const sorted = [...items].sort((a, b) => {
      const oa = order(a), ob = order(b);
      if (oa !== ob) return oa - ob;
      const [ax, ay] = pos.get(a.id)!;
      const [bx, by] = pos.get(b.id)!;
      return Math.abs(ay - by) > 80 ? ay - by : ax - bx;
    });
    return query ? sorted.filter(n => getNodeLabel(n).toLowerCase().includes(query)) : sorted;
  });

  const currentStep = $derived(
    workspace.selectedNodeIds.length === 1 ? storyNodes.findIndex(n => n.id === workspace.selectedNodeIds[0]) : -1
  );

  function goToStep(index: number) {
    const node = storyNodes[index];
    if (node) handleNodeDoubleClick(node);
  }

  // Persist a new story order as data.order = 1..N
  function saveStoryOrder(ids: string[]) {
    ids.forEach((id, i) => {
      const node = workspace.getNode(id);
      if (node && node.data.order !== i + 1) workspace.updateNodeData(id, { order: i + 1 });
    });
  }

  // Sync suppress flag with focusOnly toggle
  $effect(() => {
    if (!focusOnly) {
      workspace.suppressPropertiesPanel = false;
    }
  });

  // Pointer-based DnD sorting state
  let draggedId = $state<string | null>(null);
  let dropTargetId = $state<string | null>(null);
  let dropPosition = $state<'before' | 'after'>('after');
  let dragContext = $state<string | null>(null);
  let isDragging = $state(false);

  // Custom sort orders (local to sidebar session)
  let groupSortOrder = $state<string[]>([]);
  let rootSortOrder = $state<string[]>([]);
  let childSortOrders = $state<Record<string, string[]>>({});

  // Use centralized icon registry
  function getIcon(type: string) {
    return getIconComponent(type as NodeType);
  }

  function applyCustomOrder(nodes: MosaicNode[], order: string[]): MosaicNode[] {
    if (!order.length) return nodes;
    const orderMap = new Map(order.map((id, i) => [id, i]));
    return [...nodes].sort((a, b) => {
      const ai = orderMap.has(a.id) ? orderMap.get(a.id)! : order.length;
      const bi = orderMap.has(b.id) ? orderMap.get(b.id)! : order.length;
      return ai - bi;
    });
  }

  // Filter and organize nodes
  const organizedNodes = $derived.by(() => {
    if (!isOpen || viewMode !== 'canvas') return { groups: [], rootNodes: [], groupChildren: {} as Record<string, MosaicNode[]> };
    const nodes = workspace.nodes;
    const query = searchQuery.toLowerCase();

    const filtered = nodes.filter(node => {
      if (!query) return true;
      return getNodeLabel(node).toLowerCase().includes(query);
    });

    const groups = applyCustomOrder(
      filtered.filter(n => nodeRegistry.isContainer(n.type)),
      groupSortOrder
    );
    const rootNodes = applyCustomOrder(
      filtered.filter(n => !n.parentId && !nodeRegistry.isContainer(n.type)),
      rootSortOrder
    );
    
    const groupChildren: Record<string, MosaicNode[]> = {};
    groups.forEach(group => {
      groupChildren[group.id] = applyCustomOrder(
        filtered.filter(n => n.parentId === group.id),
        childSortOrders[group.id] || []
      );
    });

    return { groups, rootNodes, groupChildren };
  });

  // --- Pointer-based DnD handlers ---
  function handleGripDown(e: PointerEvent, nodeId: string, context: string) {
    e.preventDefault();
    e.stopPropagation();
    draggedId = nodeId;
    dragContext = context;
    isDragging = true;

    const onPointerMove = (moveEvent: PointerEvent) => {
      if (!isDragging || !draggedId) return;

      // Find the node-item or group-header element under the pointer
      const elements = document.elementsFromPoint(moveEvent.clientX, moveEvent.clientY);
      let targetEl: HTMLElement | null = null;
      for (const el of elements) {
        const htmlEl = el as HTMLElement;
        if (htmlEl.dataset.nodeId && htmlEl.dataset.nodeId !== draggedId && htmlEl.dataset.dragContext === dragContext) {
          targetEl = htmlEl;
          break;
        }
      }

      if (targetEl) {
        const rect = targetEl.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        dropPosition = moveEvent.clientY < midY ? 'before' : 'after';
        dropTargetId = targetEl.dataset.nodeId!;
      } else {
        dropTargetId = null;
      }
    };

    const onPointerUp = () => {
      if (draggedId && dropTargetId && dragContext) {
        applyDrop(draggedId, dropTargetId, dragContext);
      }
      resetDrag();
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    };

    document.addEventListener('pointermove', onPointerMove);
    document.addEventListener('pointerup', onPointerUp);
  }

  function applyDrop(fromId: string, toId: string, context: string) {
    let currentList: MosaicNode[];
    if (context === 'story') {
      currentList = storyNodes;
    } else if (context === 'groups') {
      currentList = organizedNodes.groups;
    } else if (context === 'root') {
      currentList = organizedNodes.rootNodes;
    } else {
      currentList = organizedNodes.groupChildren[context] || [];
    }

    const ids = currentList.map(n => n.id);
    const fromIdx = ids.indexOf(fromId);
    const toIdx = ids.indexOf(toId);
    if (fromIdx === -1 || toIdx === -1) return;

    ids.splice(fromIdx, 1);
    const insertIdx = dropPosition === 'before' ? ids.indexOf(toId) : ids.indexOf(toId) + 1;
    ids.splice(insertIdx, 0, fromId);

    if (context === 'story') {
      saveStoryOrder(ids);
    } else if (context === 'groups') {
      groupSortOrder = ids;
    } else if (context === 'root') {
      rootSortOrder = ids;
    } else {
      childSortOrders = { ...childSortOrders, [context]: ids };
    }
  }

  function resetDrag() {
    draggedId = null;
    dropTargetId = null;
    dragContext = null;
    isDragging = false;
  }

  function toggleGroup(groupId: string) {
    const newExpanded = new Set(expandedGroups);
    if (newExpanded.has(groupId)) {
      newExpanded.delete(groupId);
    } else {
      newExpanded.add(groupId);
    }
    expandedGroups = newExpanded;
  }

  let clickTimer: ReturnType<typeof setTimeout> | null = null;

  function selectWithoutProperties(nodeId: string) {
    workspace.suppressPropertiesPanel = true;
    workspace.setSelectedNodes([nodeId]);
    workspace.propertiesPanelOpen = false;
    workspace.selectedNodeForProperties = null;
  }

  function handleNodeClick(node: MosaicNode) {
    if (focusOnly) {
      // Delay to distinguish single vs double click
      if (clickTimer) clearTimeout(clickTimer);
      clickTimer = setTimeout(() => {
        selectWithoutProperties(node.id);
        // Fit the whole canvas into view
        fitView({ duration: 800 });
        clickTimer = null;
      }, 250);
    } else {
      workspace.setSelectedNodes([node.id]);
    }
  }

  function handleNodeDoubleClick(node: MosaicNode) {
    if (focusOnly) {
      // Cancel the pending single-click
      if (clickTimer) {
        clearTimeout(clickTimer);
        clickTimer = null;
      }
      selectWithoutProperties(node.id);
    } else {
      handleNodeClick(node);
    }
    
    const [absX, absY] = getAbsolutePosition(node);
    const width = node.width || 200;
    const height = node.height || 100;
    setCenter(
      absX + width / 2,
      absY + height / 2,
      { zoom: 1.2, duration: 800 }
    );
  }

  function getAbsolutePosition(node: MosaicNode, byId?: Map<string, MosaicNode>): [number, number] {
    let x = node.position.x;
    let y = node.position.y;
    if (node.parentId) {
      const parent = byId ? byId.get(node.parentId) : workspace.nodes.find(n => n.id === node.parentId);
      if (parent) {
        x += parent.position.x;
        y += parent.position.y;
      }
    }
    return [x, y];
  }

  function getNodeLabel(node: MosaicNode): string {
    return nodeRegistry.getDisplayName(node as unknown as { id: string; type?: string; data: Record<string, unknown> });
  }
</script>

<div class="node-list-sidebar" class:open={isOpen}>
  <div class="header">
    <h3>Nodes</h3>
    <div class="header-actions">
      <label class="focus-toggle" title="Focus only: double-click navigates without opening properties">
        <input type="checkbox" bind:checked={focusOnly} />
        <span class="toggle-track"><span class="toggle-thumb"></span></span>
        <span class="toggle-label">Focus only</span>
      </label>
      <button class="close-btn" onclick={onClose}>&times;</button>
    </div>
  </div>

  <div class="view-bar">
    <div class="segmented" role="tablist">
      <button role="tab" class:active={viewMode === 'story'} aria-selected={viewMode === 'story'} onclick={() => viewMode = 'story'}>Story</button>
      <button role="tab" class:active={viewMode === 'canvas'} aria-selected={viewMode === 'canvas'} onclick={() => viewMode = 'canvas'}>Canvas</button>
    </div>
    {#if viewMode === 'story'}
      <div class="stepper">
        <button class="step-btn" aria-label="Previous step" disabled={currentStep <= 0} onclick={() => goToStep(currentStep - 1)}><ChevronLeft size={14} /></button>
        <span class="step-count">{currentStep >= 0 ? currentStep + 1 : '–'} / {storyNodes.length}</span>
        <button class="step-btn" aria-label="Next step" disabled={currentStep >= storyNodes.length - 1} onclick={() => goToStep(currentStep + 1)}><ChevronRight size={14} /></button>
      </div>
    {/if}
  </div>

  <div class="search-bar">
    <Search size={14} class="search-icon" />
    <input 
      type="text" 
      placeholder="Filter nodes..." 
      bind:value={searchQuery}
    />
  </div>

  <div class="node-list">
    {#if viewMode === 'story'}
      {#each storyNodes.slice(0, rowLimit) as node, i (node.id)}
        {@const Icon = getIcon(node.type)}
        <div
          class="node-item story-item"
          class:selected={workspace.selectedNodeIds.includes(node.id)}
          class:dragging={draggedId === node.id}
          class:drop-before={dropTargetId === node.id && dropPosition === 'before'}
          class:drop-after={dropTargetId === node.id && dropPosition === 'after'}
          data-node-id={node.id}
          data-drag-context="story"
          onclick={() => handleNodeClick(node)}
          ondblclick={() => handleNodeDoubleClick(node)}
          role="button"
          tabindex="0"
          onkeydown={(e) => e.key === 'Enter' && handleNodeDoubleClick(node)}
        >
          <span
            class="drag-handle"
            onpointerdown={(e) => handleGripDown(e, node.id, 'story')}
            role="button"
            tabindex="-1"
            title="Drag to change the story order"
          ><GripVertical size={12} /></span>
          <span class="step-no">{i + 1}</span>
          <Icon size={14} class="node-icon" />
          <span class="node-label">{getNodeLabel(node)}</span>
        </div>
      {:else}
        <div class="empty-state">No nodes found</div>
      {/each}
      {#if storyNodes.length > rowLimit}
        <button class="show-more" onclick={() => (rowLimit += ROW_PAGE)}>Show {Math.min(ROW_PAGE, storyNodes.length - rowLimit)} more of {storyNodes.length - rowLimit}</button>
      {/if}
    {:else}
    <!-- Groups -->
    {#each organizedNodes.groups as group (group.id)}
      <div class="node-item-group">
        <div 
          class="group-header"
          class:selected={workspace.selectedNodeIds.includes(group.id)}
          class:dragging={draggedId === group.id}
          class:drop-before={dropTargetId === group.id && dropPosition === 'before'}
          class:drop-after={dropTargetId === group.id && dropPosition === 'after'}
          data-node-id={group.id}
          data-drag-context="groups"
          onclick={() => handleNodeClick(group)}
          ondblclick={() => handleNodeDoubleClick(group)}
          role="button"
          tabindex="0"
          onkeydown={(e) => e.key === 'Enter' && handleNodeDoubleClick(group)}
        >
          <span
            class="drag-handle"
            onpointerdown={(e) => handleGripDown(e, group.id, 'groups')}
            role="button"
            tabindex="-1"
          ><GripVertical size={12} /></span>
          <button 
            class="expand-btn" 
            onclick={(e) => { e.stopPropagation(); toggleGroup(group.id); }}
          >
            {#if expandedGroups.has(group.id)}
              <ChevronDown size={12} />
            {:else}
              <ChevronRight size={12} />
            {/if}
          </button>
          
          <FolderOpen size={14} class="node-icon" />
          <span class="node-label">{getNodeLabel(group)}</span>
          <span class="count-badge">{organizedNodes.groupChildren[group.id]?.length || 0}</span>
        </div>

        {#if expandedGroups.has(group.id)}
          <div class="group-children">
            {#each organizedNodes.groupChildren[group.id] || [] as child (child.id)}
              {@const Icon = getIcon(child.type)}
              <div 
                class="node-item child-node"
                class:selected={workspace.selectedNodeIds.includes(child.id)}
                class:dragging={draggedId === child.id}
                class:drop-before={dropTargetId === child.id && dropPosition === 'before'}
                class:drop-after={dropTargetId === child.id && dropPosition === 'after'}
                data-node-id={child.id}
                data-drag-context={group.id}
                onclick={() => handleNodeClick(child)}
                ondblclick={() => handleNodeDoubleClick(child)}
                role="button"
                tabindex="0"
                onkeydown={(e) => e.key === 'Enter' && handleNodeDoubleClick(child)}
              >
                <span
                  class="drag-handle"
                  onpointerdown={(e) => handleGripDown(e, child.id, group.id)}
                  role="button"
                  tabindex="-1"
                ><GripVertical size={12} /></span>
                <Icon size={14} class="node-icon" />
                <span class="node-label">{getNodeLabel(child)}</span>
              </div>
            {/each}
          </div>
        {/if}
      </div>
    {/each}

    <!-- Root Nodes -->
    {#each organizedNodes.rootNodes.slice(0, rowLimit) as node (node.id)}
      {@const Icon = getIcon(node.type)}
      <div 
        class="node-item"
        class:selected={workspace.selectedNodeIds.includes(node.id)}
        class:dragging={draggedId === node.id}
        class:drop-before={dropTargetId === node.id && dropPosition === 'before'}
        class:drop-after={dropTargetId === node.id && dropPosition === 'after'}
        data-node-id={node.id}
        data-drag-context="root"
        onclick={() => handleNodeClick(node)}
        ondblclick={() => handleNodeDoubleClick(node)}
        role="button"
        tabindex="0"
        onkeydown={(e) => e.key === 'Enter' && handleNodeDoubleClick(node)}
      >
        <span
          class="drag-handle"
          onpointerdown={(e) => handleGripDown(e, node.id, 'root')}
          role="button"
          tabindex="-1"
        ><GripVertical size={12} /></span>
        <Icon size={14} class="node-icon" />
        <span class="node-label">{getNodeLabel(node)}</span>
      </div>
    {/each}
    {#if organizedNodes.rootNodes.length > rowLimit}
      <button class="show-more" onclick={() => (rowLimit += ROW_PAGE)}>Show {Math.min(ROW_PAGE, organizedNodes.rootNodes.length - rowLimit)} more of {organizedNodes.rootNodes.length - rowLimit}</button>
    {/if}

    {#if organizedNodes.groups.length === 0 && organizedNodes.rootNodes.length === 0}
      <div class="empty-state">
        No nodes found
      </div>
    {/if}
    {/if}
  </div>
</div>

<style>
  .node-list-sidebar {
    position: absolute;
    top: 36px;
    right: 0;
    width: 248px;
    height: calc(100% - 36px);
    background: var(--mf-surface);
    border-left: 1px solid var(--mf-border);
    display: flex;
    flex-direction: column;
    transform: translateX(100%);
    transition: transform 0.2s ease;
    z-index: 50;
    font-family: var(--mf-font-ui);
  }

  .node-list-sidebar.open {
    transform: translateX(0);
    box-shadow: -12px 0 32px rgba(0, 0, 0, 0.3);
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 36px;
    padding: 0 8px 0 12px;
    border-bottom: 1px solid var(--mf-border);
  }

  .header h3 {
    font-size: 13px;
    font-weight: 600;
    color: var(--mf-text);
    margin: 0;
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .focus-toggle {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 24px;
    padding: 0 6px;
    border-radius: var(--mf-radius);
    cursor: pointer;
    user-select: none;
  }

  .focus-toggle:hover {
    background: var(--mf-hover);
  }

  .focus-toggle input {
    display: none;
  }

  .toggle-track {
    width: 24px;
    height: 14px;
    background: var(--mf-active);
    border-radius: 7px;
    position: relative;
    transition: background 0.15s ease;
  }

  .focus-toggle input:checked + .toggle-track {
    background: var(--mf-accent);
  }

  .toggle-thumb {
    position: absolute;
    top: 2px;
    left: 2px;
    width: 10px;
    height: 10px;
    background: color-mix(in oklab, var(--foreground) 45%, var(--background));
    border-radius: 50%;
    transition: transform 0.15s ease;
  }

  .focus-toggle input:checked + .toggle-track .toggle-thumb {
    transform: translateX(10px);
  }

  .toggle-label {
    font-size: 11.5px;
    color: var(--mf-text-2);
  }

  .close-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    background: none;
    border: none;
    border-radius: var(--mf-radius);
    color: var(--mf-text-3);
    font-size: 16px;
    cursor: pointer;
    padding: 0;
    line-height: 1;
  }

  .close-btn:hover {
    background: var(--mf-hover);
    color: var(--mf-text);
  }

  .search-bar {
    padding: 8px;
    position: relative;
  }

  .view-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 8px 0;
  }

  .segmented {
    display: flex;
    gap: 2px;
    padding: 2px;
    background: var(--mf-hover);
    border-radius: var(--mf-radius);
  }

  .segmented button {
    height: 22px;
    padding: 0 10px;
    background: transparent;
    border: none;
    border-radius: 4px;
    color: var(--mf-text-3);
    font-size: 12px;
    cursor: pointer;
  }

  .segmented button.active {
    background: var(--mf-active);
    color: var(--mf-text);
  }

  .stepper {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .step-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 22px;
    height: 22px;
    padding: 0;
    background: transparent;
    border: none;
    border-radius: 4px;
    color: var(--mf-text-2);
    cursor: pointer;
  }

  .step-btn:hover:not(:disabled) {
    background: var(--mf-hover);
    color: var(--mf-text);
  }

  .step-count {
    min-width: 44px;
    text-align: center;
    font-size: 11.5px;
    color: var(--mf-text-3);
    font-variant-numeric: tabular-nums;
  }

  .step-no {
    width: 20px;
    margin-right: 6px;
    flex-shrink: 0;
    font-size: 11px;
    color: var(--mf-text-3);
    text-align: right;
    font-variant-numeric: tabular-nums;
  }

  .search-bar :global(.search-icon) {
    position: absolute;
    left: 17px;
    top: 50%;
    transform: translateY(-50%);
    color: var(--mf-text-3);
  }

  .search-bar input {
    width: 100%;
    height: 28px;
    background: var(--mf-hover);
    border: 1px solid transparent;
    border-radius: var(--mf-radius);
    padding: 0 8px 0 28px;
    color: var(--mf-text);
    font-size: 12.5px;
    outline: none;
  }

  .search-bar input:focus {
    background: var(--mf-surface-2);
    border-color: var(--mf-accent);
  }

  .node-list {
    flex: 1;
    overflow-y: auto;
    padding: 0 6px 8px;
  }

  .node-item, .group-header {
    display: flex;
    align-items: center;
    height: var(--mf-row);
    padding: 0 6px;
    border-radius: 4px;
    cursor: pointer;
    color: var(--mf-text-2);
    font-size: 12.5px;
    user-select: none;
    position: relative;
  }

  .node-item:hover, .group-header:hover {
    background: var(--mf-hover);
    color: var(--mf-text);
  }

  .node-item.selected, .group-header.selected {
    background: var(--mf-accent-soft);
    color: var(--mf-text);
  }

  /* DnD styles */
  .drag-handle {
    display: flex;
    align-items: center;
    color: var(--mf-text-3);
    margin-right: 2px;
    cursor: grab;
    flex-shrink: 0;
    opacity: 0;
    transition: opacity 0.12s ease;
    touch-action: none;
  }

  .node-item:hover .drag-handle,
  .group-header:hover .drag-handle {
    opacity: 1;
  }

  .drag-handle:active {
    cursor: grabbing;
  }

  .node-item.dragging, .group-header.dragging {
    opacity: 0.4;
  }

  .node-item.drop-before, .group-header.drop-before {
    box-shadow: inset 0 2px 0 0 var(--mf-accent);
  }

  .node-item.drop-after, .group-header.drop-after {
    box-shadow: inset 0 -2px 0 0 var(--mf-accent);
  }

  .node-item :global(.node-icon),
  .group-header :global(.node-icon) {
    margin-right: 8px;
    color: var(--mf-text-3);
    flex-shrink: 0;
  }

  .node-item.selected :global(.node-icon),
  .group-header.selected :global(.node-icon) {
    color: var(--mf-accent);
  }

  .node-label {
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .expand-btn {
    display: flex;
    align-items: center;
    background: none;
    border: none;
    border-radius: 3px;
    color: var(--mf-text-3);
    padding: 1px;
    margin-right: 4px;
    cursor: pointer;
  }

  .expand-btn:hover {
    background: var(--mf-active);
    color: var(--mf-text);
  }

  .count-badge {
    font-size: 11px;
    color: var(--mf-text-3);
    margin-left: 8px;
    font-variant-numeric: tabular-nums;
  }

  .show-more {
    width: calc(100% - 16px);
    margin: 6px 8px;
    padding: 6px;
    border: 1px dashed var(--mf-border-strong);
    border-radius: var(--mf-radius);
    background: transparent;
    color: var(--mf-text-3);
    font-size: 12px;
  }

  .show-more:hover {
    color: var(--mf-text);
    background: var(--mf-hover);
  }

  .child-node {
    padding-left: 26px;
  }

  .empty-state {
    padding: 20px;
    text-align: center;
    color: var(--mf-text-3);
    font-size: 12.5px;
  }
</style>

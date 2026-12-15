<script lang="ts">
  import { onMount, tick, untrack } from 'svelte';
  import { slide } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import Canvas from '$lib/components/Canvas.svelte';
  import Sidebar from '$lib/components/Sidebar.svelte';
  import PropertiesPanel from '$lib/components/PropertiesPanel.svelte';
  import PropertiesPopover from '$lib/components/PropertiesPopover.svelte';
  import NodePeek from '$lib/components/NodePeek.svelte';
  import NetLabelPopover from '$lib/components/NetLabelPopover.svelte';
  import { netHover } from '$lib/stores/net-hover.svelte';
  import VaultPicker from '$lib/components/VaultPicker.svelte';
  import CanvasList from '$lib/components/CanvasList.svelte';
  import CanvasHeader from '$lib/components/CanvasHeader.svelte';
  import QuickToolbar from '$lib/components/QuickToolbar.svelte';
  import WorkflowSearch from '$lib/components/WorkflowSearch.svelte';
  import PagesSidebar from '$lib/components/PagesSidebar.svelte';
  import LinkPreview from '$lib/components/LinkPreview.svelte';
  import SettingsDialog from '$lib/components/settings/SettingsDialog.svelte';
  import CommandPalette from '$lib/components/CommandPalette.svelte';
  import PluginPanel from '$lib/plugins/PluginPanel.svelte';
  import { panels } from '$lib/stores/panels.svelte';
  import { ui } from '$lib/stores/ui.svelte';
  import { settings } from '$lib/stores/settings.svelte';
  import { mcp } from '$lib/stores/mcp.svelte';
  import { toggleFocusMode } from '$lib/commands/core';
  import { keybindings } from '$lib/kernel/keybindings.svelte';
  import { pageNav } from '$lib/stores/pages.svelte';
  import { workspace } from '$lib/stores/workspace.svelte';
  import { vaultStore } from '$lib/stores/vault.svelte';
  import { loadWorkspace, exportAsPng, exportAsSvg, exportAsJson, syncOpenCanvas } from '$lib/services/fileOperations';
  import { packageDialogs } from '$lib/stores/packages.svelte';
  import PackageImportDialog from '$lib/components/PackageImportDialog.svelte';
  import PackageExportDialog from '$lib/components/PackageExportDialog.svelte';
  import { knowledge } from '$lib/stores/knowledge.svelte';
  import { consumePendingFocus, openWikilink, wikilinkLabel } from '$lib/services/navigation';
  import { setWikilinkLabelResolver, setImageSrcResolver } from '@mosaicflow/node-sdk';
  import { attachmentUrl } from '$lib/services/attachments';
  import GraphView from '$lib/components/graph/GraphView.svelte';
  import { startReminders } from '$lib/services/reminders';
  import { watchVaultPages } from '$lib/services/vaultWatcher';

  setWikilinkLabelResolver(wikilinkLabel);
  setImageSrcResolver(attachmentUrl);
  import { initOpenFiles, processOpenFiles } from '$lib/services/openFiles';
  import { openExternal } from '$lib/utils';
  import { message } from '@tauri-apps/plugin-dialog';
  import type { CanvasInfo } from '$lib/services/vaultService';
  

  const PANEL_TRANSITION = { axis: 'x', duration: 200, easing: cubicOut } as const;
  
  // Track the current canvas ID to detect changes
  let currentCanvasId = $state<string | null>(null);

  // Load canvas when current canvas changes
  $effect(() => {
    const canvas = vaultStore.currentCanvas;
    if (canvas) untrack(() => pageNav.visit(canvas.id));
    // Closing a canvas forgets it, so reopening the same one (e.g. after it was replaced) reloads it.
    if (!canvas) currentCanvasId = null;
    if (canvas && canvas.id !== currentCanvasId) {
      currentCanvasId = canvas.id;
      loadCurrentCanvas();
    }
  });

  onMount(async () => {
    // Initialize vault store on mount
    await vaultStore.initialize();
  });

  onMount(() => ui.watchViewport());

  // The net label popover is anchored to screen coordinates, so it closes when the canvas moves.
  $effect(() => {
    void workspace.viewport;
    untrack(() => netHover.close());
  });

  $effect(() => {
    void settings.current.mcp;
    untrack(() => mcp.sync());
  });

  $effect(() => {
    const mode = settings.current.canvas.propertiesOnSelect;
    workspace.autoOpenProperties = !ui.focusMode && (mode === 'always' || (mode === 'wide' && !ui.compact));
  });

  // On narrow windows the panels float over the canvas, so touching the canvas puts them away.
  function dismissOverlays(e: PointerEvent) {
    if (!ui.compact || !(e.target as HTMLElement).closest('.svelte-flow__pane')) return;
    pageNav.sidebarOpen = false;
    workspace.propertiesPanelOpen = false;
  }

  // Not persisted, so the sidebar preference for wide windows survives.
  $effect(() => {
    if (ui.compact && settings.current.canvas.autoHidePagesOnNarrow) untrack(() => (pageNav.sidebarOpen = false));
  });

  // Remembers where each page was left; saving waits until the page's own view has been applied.
  let viewReady = false;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    const { x, y, zoom } = workspace.viewport;
    const nodeList = ui.nodeListOpen;
    const id = currentCanvasId;
    if (!id || !viewReady) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => pageNav.saveView(id, { x, y, zoom, nodeList }), 400);
  });

  // Files opened from the OS (double-clicked .mosaic etc.) are imported once a vault is open.
  onMount(() => {
    let stop: (() => void) | undefined;
    initOpenFiles().then((s) => (stop = s));
    return () => stop?.();
  });

  // Calendar reminders and finished timers, vault-wide.
  onMount(() => startReminders());

  $effect(() => {
    if (vaultStore.isInitialized && vaultStore.currentVault) processOpenFiles();
  });

  // Vault-wide index for search, wikilinks, backlinks and tags
  $effect(() => {
    if (vaultStore.currentVault && vaultStore.canvases) knowledge.loadVault();
  });

  // Pages added, renamed or removed by other tools (e.g. the MCP server) appear without a reload.
  $effect(() => {
    const path = vaultStore.currentVault?.path;
    if (!path) return;
    let stop: (() => void) | undefined;
    let cancelled = false;
    watchVaultPages(path, async () => {
      await vaultStore.refreshCanvases();
      syncOpenCanvas();
    }).then((s) => (cancelled ? s() : (stop = s)));
    return () => {
      cancelled = true;
      stop?.();
    };
  });

  $effect(() => {
    void workspace.nodes;
    knowledge.scheduleLiveRefresh();
  });

  // Links inside rendered markdown: wikilinks navigate, tags highlight, web links open in the browser.
  function handleContentClick(e: MouseEvent) {
    const target = e.target as HTMLElement | null;
    const wikilink = target?.closest<HTMLAnchorElement>('a.wikilink');
    if (wikilink) {
      e.preventDefault();
      e.stopPropagation();
      openWikilink(wikilink.dataset.wikilink ?? '');
      return;
    }
    const tag = target?.closest<HTMLElement>('.tag-pill[data-tag]');
    if (tag) {
      e.stopPropagation();
      knowledge.toggleTag(tag.dataset.tag ?? null);
      return;
    }
    const link = target?.closest<HTMLAnchorElement>('.markdown-content a[href], .cm-markdoc-renderBlock a[href]');
    if (link) {
      e.preventDefault();
      openExternal(link.href);
    }
  }

  onMount(() => {
    document.addEventListener('click', handleContentClick, true);
    return () => document.removeEventListener('click', handleContentClick, true);
  });

  // Two loads can overlap (e.g. "New page" reloads the open page while creating the new one);
  // only the latest may touch the store.
  let loadToken = 0;

  async function loadCurrentCanvas() {
    if (!vaultStore.currentCanvas) return;
    const token = ++loadToken;
    const isCurrent = () => token === loadToken;
    
    try {
      viewReady = false;
      clearTimeout(saveTimer);
      ui.zoomReturn = null;
      if (ui.compact && settings.current.canvas.autoHidePagesOnNarrow) pageNav.sidebarOpen = false;
      knowledge.detachLive();
      // Clear workspace first
      workspace.clear();
      
      // Always set the workspace path to the canvas path and initialize file services
      workspace.initFileServices(vaultStore.currentCanvas.path);
      // Sync name from canvas metadata
      workspace.name = vaultStore.currentCanvas.name;
      
      // Try to load existing workspace data
      const canvas = vaultStore.currentCanvas;
      const success = await loadWorkspace(canvas.path, isCurrent);
      if (!isCurrent()) return;
      if (!success) {
        // If no workspace.json exists yet, that's fine - we just start fresh
        console.log('No existing workspace data, starting fresh');
      }
      knowledge.attachLive(canvas.id);
      const focused = await consumePendingFocus();
      if (!isCurrent()) return;
      showLoadedCanvas(canvas.id, focused);
    } catch (err) {
      console.error('Failed to load canvas:', err);
    }
  }
  
  // Pages reopen where they were left, or fitted to their content (also when the setting is "fit").
  async function showLoadedCanvas(id: string, focused: boolean) {
    await tick();
    const saved = !focused && settings.current.canvas.pageOpenView === 'restore' ? pageNav.viewOf(id) : undefined;
    if (saved) ui.nodeListOpen = saved.nodeList;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (saved) {
        window.dispatchEvent(new CustomEvent('mosaicflow:setViewport', { detail: { x: saved.x, y: saved.y, zoom: saved.zoom } }));
      } else if (!focused) {
        window.dispatchEvent(new CustomEvent('mosaicflow:fitView', { detail: { padding: 0.1, maxZoom: 1, duration: 0 } }));
      }
      if (currentCanvasId === id) viewReady = true;
    }));
  }

  async function handleHome() {
    // Go back to canvas list or vault picker (auto-save handles persistence)
    currentCanvasId = null;
    knowledge.detachLive();
    workspace.clear();
    vaultStore.closeCanvas();
  }

  async function handleExport() {
    await exportAsJson();
  }

  async function handleExportPng() {
    try {
      const success = await exportAsPng();
      if (!success) {
        await message('Failed to export canvas as PNG', { title: 'Error', kind: 'error' });
      }
    } catch (err) {
      console.error('Failed to export PNG:', err);
      await message('Failed to export canvas as PNG', { title: 'Error', kind: 'error' });
    }
  }

  async function handleExportSvg() {
    try {
      const success = await exportAsSvg();
      if (!success) {
        await message('Failed to export canvas as SVG', { title: 'Error', kind: 'error' });
      }
    } catch (err) {
      console.error('Failed to export SVG:', err);
      await message('Failed to export canvas as SVG', { title: 'Error', kind: 'error' });
    }
  }

  async function handleNewCanvas() {
    // Create new canvas (auto-save handles current canvas persistence)
    // Name is auto-generated as "Untitled 1", "Untitled 2", etc.
    currentCanvasId = null;
    knowledge.detachLive();
    workspace.clear();
    await vaultStore.createCanvas();
  }

  function handleSearch() {
    ui.searchOpen = true;
  }

  async function handleCanvasSelect(canvas: CanvasInfo) {
    // Switch to selected canvas (auto-save handles persistence)
    await vaultStore.openCanvas(canvas);
    ui.searchOpen = false;
  }

  // Mouse back/forward buttons
  function handleMouseNav(e: MouseEvent) {
    if (vaultStore.appView !== 'canvas' || (e.button !== 3 && e.button !== 4)) return;
    e.preventDefault();
    if (e.button === 3) pageNav.goBack();
    else pageNav.goForward();
  }
</script>

<svelte:window onkeydown={(e) => keybindings.handle(e, vaultStore.appView)} onmouseup={handleMouseNav} />

{#if !vaultStore.isInitialized || vaultStore.isLoading}
  <div class="loading-screen">
    <div class="loader"></div>
    <p>Loading MosaicFlow...</p>
  </div>
{:else if vaultStore.appView === 'vault-picker'}
  <VaultPicker />
{:else if vaultStore.appView === 'canvas-list'}
  <CanvasList />
{:else if vaultStore.appView === 'canvas' && vaultStore.currentCanvas}
  <div class="app">
    {#if !ui.focusMode}
    <Sidebar 
      onSearch={handleSearch}
      onExport={handleExport}
      onExportPackage={() => packageDialogs.openExport('current')}
      onExportPng={handleExportPng}
      onExportSvg={handleExportSvg}
      onPlugins={() => ui.openSettings('plugins')}
      onSettings={() => ui.openSettings()}
    />
    {/if}
    
    <div class="main-content" class:compact={ui.compact} class:focus={ui.focusMode}>
      {#if pageNav.sidebarOpen}
        <div class="panel-slot left" transition:slide={PANEL_TRANSITION}>
          <PagesSidebar onSearch={handleSearch} onNewCanvas={handleNewCanvas} onAllPages={handleHome} />
        </div>
      {/if}
      <div class="canvas-container" onpointerdowncapture={dismissOverlays}>
        <CanvasHeader onToggleNodeList={() => (ui.nodeListOpen = !ui.nodeListOpen)} />
        {#if !ui.focusMode}
          <QuickToolbar />
        {:else}
          <button class="exit-focus" onclick={toggleFocusMode} title="Exit focus mode (Ctrl+.)">Exit focus</button>
        {/if}
        <Canvas showNodeList={ui.nodeListOpen} onToggleNodeList={() => (ui.nodeListOpen = !ui.nodeListOpen)} />
        {#if ui.graphOpen}
          <GraphView />
        {/if}
      </div>
      
      {#if workspace.propertiesPanelOpen && !ui.propertiesPopover}
        <div class="panel-slot right" transition:slide={PANEL_TRANSITION}>
          <PropertiesPanel onClose={() => workspace.propertiesPanelOpen = false} />
        </div>
      {/if}
      {#if panels.open}
        <div class="panel-slot right" transition:slide={PANEL_TRANSITION}>
          {#key panels.open.id}
            <PluginPanel panel={panels.open} />
          {/key}
        </div>
      {/if}
    </div>
    
    <WorkflowSearch 
      isOpen={ui.searchOpen}
      onClose={() => (ui.searchOpen = false)}
      onCanvasSelect={handleCanvasSelect}
    />
    <LinkPreview />
    {#if workspace.propertiesPanelOpen && ui.propertiesPopover}
      <PropertiesPopover onClose={() => (workspace.propertiesPanelOpen = false)} />
    {/if}
    <NodePeek />
    <NetLabelPopover />
  </div>
{:else}
  <VaultPicker />
{/if}

{#if ui.settingsOpen}
  <SettingsDialog />
{/if}

{#if ui.paletteOpen}
  <CommandPalette />
{/if}

{#if packageDialogs.importPreview}
  <PackageImportDialog preview={packageDialogs.importPreview} onClose={() => (packageDialogs.importPreview = null)} />
{/if}
{#if packageDialogs.exportPreselect && vaultStore.currentVault}
  <PackageExportDialog preselect={packageDialogs.exportPreselect} onClose={() => (packageDialogs.exportPreselect = null)} />
{/if}

<style lang="postcss">
  @reference "tailwindcss";

  :global(*) {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  :global(body) {
    background-color: var(--mf-bg);
    color: var(--mf-text);
    overflow: hidden;
  }
  
  .loading-screen {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100vh;
    gap: 1rem;
  }

  .loader {
    width: 40px;
    height: 40px;
    border: 3px solid var(--mf-border-strong);
    border-top-color: var(--mf-accent);
    border-radius: 50%;
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .loading-screen p {
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }
  
  .app {
    display: flex;
    height: 100vh;
    width: 100vw;
    overflow: hidden;
  }
  
  .main-content {
    display: flex;
    flex: 1;
    margin-left: 44px;
    overflow: hidden;
    position: relative;
  }

  .main-content.focus {
    margin-left: 0;
  }

  .main-content.compact .panel-slot {
    position: absolute;
    top: 0;
    z-index: 20;
    box-shadow: 0 0 24px rgba(0, 0, 0, 0.45);
  }

  .main-content.compact .panel-slot.left {
    left: 0;
  }

  .main-content.compact .panel-slot.right {
    right: 0;
  }

  .exit-focus {
    position: absolute;
    bottom: 12px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 10;
    padding: 4px 10px;
    font-size: 0.75rem;
    color: var(--mf-text-2);
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: var(--mf-radius);
    opacity: 0.6;
    cursor: pointer;
  }

  .exit-focus:hover {
    opacity: 1;
  }
  
  .canvas-container {
    flex: 1;
    position: relative;
    overflow: hidden;
  }

  /* Fixed-width panels are clipped while the slot's width animates */
  .panel-slot {
    display: flex;
    flex-shrink: 0;
    height: 100vh;
  }

  .panel-slot.right {
    justify-content: flex-end;
  }
  
  /* Global scrollbar styles */
  :global(::-webkit-scrollbar) {
    width: 6px;
    height: 6px;
  }
  
  :global(::-webkit-scrollbar-track) {
    background: transparent;
  }
  
  :global(::-webkit-scrollbar-thumb) {
    background: color-mix(in srgb, var(--foreground) 10%, transparent);
    border-radius: 3px;
  }
  
  :global(::-webkit-scrollbar-thumb:hover) {
    background: color-mix(in srgb, var(--foreground) 18%, transparent);
  }
  
  /* Global button styles */
  :global(button) {
    font-family: inherit;
    cursor: pointer;
    border: none;
    outline: none;
  }
  
  :global(button:disabled) {
    cursor: not-allowed;
    opacity: 0.5;
  }
  
  /* Global input styles */
  :global(input),
  :global(textarea),
  :global(select) {
    font-family: inherit;
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 6px;
    color: var(--foreground);
    padding: 8px 12px;
  }
  
  :global(input:focus),
  :global(textarea:focus),
  :global(select:focus) {
    outline: none;
    border-color: var(--mf-accent);
  }
  
  :global(input::placeholder) {
    color: var(--faint);
  }
  
  /* Global link styles */
  :global(a) {
    color: var(--blue);
    text-decoration: none;
  }
  
  :global(a:hover) {
    text-decoration: underline;
  }
</style>

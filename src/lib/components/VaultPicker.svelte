<script lang="ts">
  import { open } from '@tauri-apps/plugin-dialog';
  import { vaultStore } from '$lib/stores/vault.svelte';
  import { confirmDanger } from '$lib/utils/confirm';
  import { FolderOpen, Plus, Clock, Trash2, ArrowRight, Layers, Loader2, AlertCircle } from 'lucide-svelte';
  import { Button } from '$lib/components/ui/button';

  let isCreating = $state(false);
  let newVaultName = $state('');
  let selectedParentPath = $state<string | null>(null);
  let showCreateForm = $state(false);

  async function selectParentFolder() {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: 'Select folder for your MosaicVault',
      });
      
      if (selected && typeof selected === 'string') {
        selectedParentPath = selected;
      }
    } catch (error) {
      console.error('Failed to select folder:', error);
    }
  }

  async function handleCreateVault() {
    if (!selectedParentPath || !newVaultName.trim()) return;
    
    isCreating = true;
    try {
      await vaultStore.createVault(selectedParentPath, newVaultName.trim());
    } catch (error) {
      console.error('Failed to create vault:', error);
    } finally {
      isCreating = false;
    }
  }

  async function handleOpenVault() {
    try {
      const selected = await open({
        directory: true,
        multiple: false,
        title: 'Open MosaicVault',
      });
      
      if (selected && typeof selected === 'string') {
        await vaultStore.openVault(selected);
      }
    } catch (error) {
      console.error('Failed to open vault:', error);
    }
  }

  async function handleOpenRecent(path: string) {
    await vaultStore.openVault(path);
  }

  async function handleRemoveRecent(path: string, e: Event) {
    e.stopPropagation();
    const name = vaultStore.recentVaults.find((v) => v.path === path)?.name ?? path;
    if (await confirmDanger(`Remove "${name}" from the list?\n\nThe vault's files stay on disk at:\n${path}`, 'Remove vault from list', 'Remove')) {
      vaultStore.removeFromRecent(path);
    }
  }

  function formatDate(iso: string): string {
    const date = new Date(iso);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  }

  function startCreate() {
    showCreateForm = true;
    newVaultName = '';
    selectedParentPath = null;
  }

  function cancelCreate() {
    showCreateForm = false;
    newVaultName = '';
    selectedParentPath = null;
  }
</script>

<div class="vault-picker">
  <div class="vault-picker-content">
    <!-- Logo and Title -->
    <div class="header">
      <div class="logo">
        <Layers size={26} strokeWidth={1.75} />
      </div>
      <h1>MosaicFlow</h1>
      <p class="tagline">Visual canvas for ideas and research</p>
    </div>

    {#if vaultStore.isLoading}
      <div class="loading-container">
        <Loader2 size={32} class="animate-spin" />
        <p>Loading...</p>
      </div>
    {:else if vaultStore.error}
      <div class="error-container">
        <AlertCircle size={24} />
        <p>{vaultStore.error}</p>
        <Button onclick={() => vaultStore.error = null} variant="outline" size="sm">
          Dismiss
        </Button>
      </div>
    {:else if showCreateForm}
      <!-- Create Vault Form -->
      <div class="create-form">
        <h2>Create New MosaicVault</h2>
        <p class="form-description">
          A MosaicVault is where all your canvases and investigations are stored.
        </p>
        
        <div class="form-field">
          <label for="vault-name">Vault Name</label>
          <input
            id="vault-name"
            type="text"
            bind:value={newVaultName}
            placeholder="My Investigation"
            class="vault-name-input"
          />
        </div>
        
        <div class="form-field">
          <span>Location</span>
          {#if selectedParentPath}
            <div class="selected-path">
              <span class="path-text">{selectedParentPath}</span>
              <button class="change-btn" onclick={selectParentFolder}>Change</button>
            </div>
          {:else}
            <Button onclick={selectParentFolder} variant="outline" class="w-full">
              <FolderOpen size={18} class="mr-2" />
              Select Folder
            </Button>
          {/if}
        </div>

        {#if selectedParentPath && newVaultName}
          <p class="vault-path-preview">
            Will be created at: <code>{selectedParentPath}/{newVaultName.replace(/[^a-zA-Z0-9-_\s]/g, '_')}</code>
          </p>
        {/if}
        
        <div class="form-actions">
          <Button onclick={cancelCreate} variant="ghost">
            Cancel
          </Button>
          <Button 
            onclick={handleCreateVault} 
            disabled={!selectedParentPath || !newVaultName.trim() || isCreating}
          >
            {#if isCreating}
              <Loader2 size={18} class="mr-2 animate-spin" />
              Creating...
            {:else}
              Create Vault
            {/if}
          </Button>
        </div>
      </div>
    {:else}
      <!-- Main vault picker -->
      <div class="vault-options">
        <div class="actions">
          <button class="action-card" onclick={startCreate}>
            <Plus size={24} strokeWidth={1.5} />
            <span>Create New Vault</span>
            <p class="action-desc">Start a fresh investigation workspace</p>
          </button>
          <button class="action-card" onclick={handleOpenVault}>
            <FolderOpen size={24} strokeWidth={1.5} />
            <span>Open Existing Vault</span>
            <p class="action-desc">Open a vault you've created before</p>
          </button>
        </div>

        {#if vaultStore.recentVaults.length > 0}
          <div class="recent-section">
            <h3>
              <Clock size={16} strokeWidth={1.5} />
              Recent Vaults
            </h3>
            <div class="recent-list">
              {#each vaultStore.recentVaults as vault (vault.path)}
                <div class="recent-item">
                  <button 
                    class="recent-info-btn"
                    onclick={() => handleOpenRecent(vault.path)}
                  >
                    <div class="recent-info">
                      <span class="recent-name">{vault.name}</span>
                      <span class="recent-path">{vault.path}</span>
                    </div>
                    <div class="recent-meta">
                      <span class="recent-date">{formatDate(vault.last_opened)}</span>
                      <ArrowRight size={16} class="arrow" />
                    </div>
                  </button>
                  <button 
                    class="delete-btn"
                    onclick={(e) => handleRemoveRecent(vault.path, e)}
                    title="Remove from recent"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</div>

<style>
  .vault-picker {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--background);
    padding: 2rem;
  }

  .vault-picker-content {
    max-width: 600px;
    width: 100%;
  }

  .header {
    text-align: center;
    margin-bottom: 3rem;
  }

  .logo {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    background: var(--signal);
    border-radius: 12px;
    margin-bottom: 1rem;
    color: var(--primary-foreground);
  }

  h1 {
    font-family: var(--mf-font-heading);
    font-size: 22px;
    font-weight: 700;
    margin: 0 0 0.375rem 0;
    color: var(--foreground);
  }

  .tagline {
    color: var(--muted-foreground);
    font-size: 13px;
    margin: 0;
  }

  .loading-container,
  .error-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 3rem;
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 12px;
    text-align: center;
  }

  .error-container {
    border-color: var(--red);
  }

  .error-container p {
    color: var(--red);
  }

  :global(.animate-spin) {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .create-form {
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 12px;
    padding: 2rem;
  }

  .create-form h2 {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0 0 0.5rem 0;
  }

  .form-description {
    color: var(--muted-foreground);
    font-size: 0.875rem;
    margin: 0 0 1.5rem 0;
  }

  .form-field {
    margin-bottom: 1.25rem;
  }

  .form-field label,
  .form-field > span {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    margin-bottom: 0.5rem;
    color: var(--foreground);
  }

  .vault-name-input {
    width: 100%;
    padding: 0.75rem 1rem;
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 8px;
    color: var(--foreground);
    font-size: 1rem;
  }

  .vault-name-input:focus {
    outline: none;
    border-color: var(--mf-accent);
  }

  .selected-path {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 8px;
  }

  .path-text {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.875rem;
    color: var(--foreground);
  }

  .change-btn {
    background: transparent;
    border: none;
    color: var(--blue);
    cursor: pointer;
    font-size: 0.875rem;
  }

  .change-btn:hover {
    text-decoration: underline;
  }

  .vault-path-preview {
    font-size: 0.75rem;
    color: var(--faint);
    margin: 0.5rem 0 1rem;
  }

  .vault-path-preview code {
    background: var(--mf-surface-2);
    padding: 0.25rem 0.5rem;
    border-radius: 4px;
    font-family: 'SF Mono', Monaco, monospace;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .action-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 1.5rem 1.25rem;
    background: var(--card);
    border: 1px solid var(--mf-border-strong);
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s;
    color: var(--foreground);
    text-align: center;
  }

  .action-card:hover {
    border-color: var(--mf-accent);
    background: var(--hover);
  }

  .action-card span {
    font-size: 0.875rem;
    font-weight: 500;
  }

  .action-desc {
    font-size: 0.75rem;
    color: var(--faint);
    margin: 0;
  }

  .recent-section h3 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted-foreground);
    margin: 0 0 1rem 0;
  }

  .recent-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .recent-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem;
    background: var(--mf-surface-2);
    border: 1px solid var(--mf-border-strong);
    border-radius: 8px;
    transition: all 0.2s;
  }

  .recent-item:hover {
    border-color: var(--mf-accent);
    background: var(--hover);
  }

  .recent-info-btn {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.5rem 0.75rem;
    background: transparent;
    border: none;
    cursor: pointer;
    text-align: left;
    color: var(--foreground);
  }

  .recent-info {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    overflow: hidden;
  }

  .recent-name {
    font-weight: 500;
    font-size: 0.875rem;
  }

  .recent-path {
    font-size: 0.75rem;
    color: var(--faint);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-meta {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .recent-date {
    font-size: 0.75rem;
    color: var(--faint);
    white-space: nowrap;
  }

  .delete-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: transparent;
    border: none;
    color: var(--faint);
    cursor: pointer;
    border-radius: 6px;
    opacity: 0;
    transition: all 0.2s;
  }

  .recent-item:hover .delete-btn {
    opacity: 1;
  }

  .delete-btn:hover {
    color: var(--red);
    background: color-mix(in srgb, var(--red) 10%, transparent);
  }

  .recent-meta :global(.arrow) {
    color: var(--faint);
  }

  .recent-item:hover :global(.arrow) {
    color: var(--blue);
  }
</style>

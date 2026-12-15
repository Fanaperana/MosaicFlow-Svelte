<!--
  CredentialNode - Data Category
  
  Credential/secret data (masked by default).
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { CredentialNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Key, Eye, EyeOff, Copy, AlertTriangle } from 'lucide-svelte';
  import { NodeWrapper, NodeField } from '@mosaicflow/node-sdk';

  type CredentialNodeType = Node<CredentialNodeData, 'credential'>;

  let { data, selected, id }: NodeProps<CredentialNodeType> = $props();
  
  let showPassword = $state(false);

  function updateField(field: keyof CredentialNodeData, value: string) {
    workspace.updateNodeData(id, { [field]: value });
  }

  function copyField(value: string | undefined) {
    if (value) {
      navigator.clipboard.writeText(value);
    }
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="credential" class="credential-node">
  {#snippet header()}
    <span class="node-icon"><Key size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  <div class="security-warning">
    <AlertTriangle size={12} />
    <span>Sensitive Data</span>
  </div>
  
  <NodeField 
    label="Service"
    value={data.service || ''}
    placeholder="Service name"
    oninput={(v) => updateField('service', v)}
  />
  
  <NodeField 
    label="Username"
    value={data.username || ''}
    placeholder="Username/email"
    oninput={(v) => updateField('username', v)}
  />
  
  <div class="password-field">
    <label class="field-label" for="cred-password">Password</label>
    <div class="password-input-wrapper">
      <input
        id="cred-password"
        type={showPassword ? 'text' : 'password'}
        class="password-input nodrag"
        value={data.password || ''}
        placeholder="••••••••"
        oninput={(e) => updateField('password', (e.target as HTMLInputElement).value)}
      />
      <button class="toggle-visibility" onclick={() => showPassword = !showPassword} type="button">
        {#if showPassword}
          <EyeOff size={14} />
        {:else}
          <Eye size={14} />
        {/if}
      </button>
      <button class="copy-btn" onclick={() => copyField(data.password as string)} type="button">
        <Copy size={14} />
      </button>
    </div>
  </div>
  
  {#if data.source}
    <div class="credential-source">
      <span class="label">Source:</span>
      <span class="value">{data.source}</span>
    </div>
  {/if}
  
  {#if data.compromised}
    <div class="compromised-badge">
      <AlertTriangle size={12} />
      COMPROMISED
    </div>
  {/if}
</NodeWrapper>

<style>
  .security-warning {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    background: color-mix(in srgb, var(--amber) 10%, transparent);
    border: 1px solid color-mix(in srgb, var(--amber) 30%, transparent);
    border-radius: 4px;
    font-size: 10px;
    color: var(--amber);
    margin-bottom: 12px;
  }

  .password-field {
    margin-bottom: 8px;
  }

  .field-label {
    display: block;
    font-size: 10px;
    color: var(--muted-foreground);
    margin-bottom: 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .password-input-wrapper {
    display: flex;
    gap: 4px;
  }

  .password-input {
    flex: 1;
    padding: 8px;
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 4px;
    color: var(--foreground);
    font-size: 12px;
    font-family: monospace;
    outline: none;
  }

  .password-input:focus {
    border-color: var(--mf-accent);
  }

  .toggle-visibility,
  .copy-btn {
    padding: 6px 8px;
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 4px;
    color: var(--muted-foreground);
    cursor: pointer;
  }

  .toggle-visibility:hover,
  .copy-btn:hover {
    background: color-mix(in srgb, var(--foreground) 10%, transparent);
    color: var(--foreground);
  }

  .credential-source {
    margin-top: 8px;
    font-size: 11px;
    color: var(--faint);
  }

  .credential-source .label {
    color: var(--faint);
  }

  .compromised-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
    padding: 6px 10px;
    background: color-mix(in srgb, var(--red) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--red) 40%, transparent);
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    color: var(--red);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }
</style>

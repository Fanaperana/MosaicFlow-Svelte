<!--
  ImageNode - Content Category
  
  Display images with drag-and-drop, file picker, and URL input support.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { ImageNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Image, Camera, Upload, Link } from 'lucide-svelte';
  import { open } from '@tauri-apps/plugin-dialog';
  import { NodeWrapper, attachmentUrl, importImageFile, importImageBytes } from '@mosaicflow/node-sdk';

  type ImageNodeType = Node<ImageNodeData, 'image'>;

  let { data, selected, id }: NodeProps<ImageNodeType> = $props();

  // A picture stored in the vault (imagePath) wins over a link (imageUrl).
  const src = $derived((data.imagePath && attachmentUrl(data.imagePath)) || data.imageUrl || '');
  
  let isDraggingOver = $state(false);
  let showUrlInput = $state(false);
  let urlInputValue = $state('');

  function useStored(path: string) {
    workspace.updateNodeData(id, { imagePath: path, imageUrl: '' });
  }

  function handleDragOver(e: DragEvent) {
    e.preventDefault();
    isDraggingOver = true;
  }

  function handleDragLeave() {
    isDraggingOver = false;
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault();
    isDraggingOver = false;
    const file = e.dataTransfer?.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const stored = await importImageBytes(new Uint8Array(await file.arrayBuffer()), file.name);
      useStored(stored.path);
    } catch (err) {
      console.error('Failed to import image:', err);
    }
  }

  async function handlePickImage() {
    try {
      const file = await open({
        multiple: false,
        filters: [{
          name: 'Images',
          extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg', 'avif']
        }]
      });
      if (typeof file === 'string') useStored((await importImageFile(file)).path);
    } catch (err) {
      console.error('Failed to pick image:', err);
    }
  }

  function handleUrlSubmit() {
    if (urlInputValue.trim()) {
      workspace.updateNodeData(id, { imageUrl: urlInputValue.trim(), imagePath: '' });
      showUrlInput = false;
      urlInputValue = '';
    }
  }

  function handleUrlKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter') {
      handleUrlSubmit();
    } else if (e.key === 'Escape') {
      showUrlInput = false;
      urlInputValue = '';
    }
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="image" class="image-node">
  {#snippet header()}
    <span class="node-icon"><Image size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div 
    class="image-content"
    class:dragging-over={isDraggingOver}
    ondragover={handleDragOver}
    ondragleave={handleDragLeave}
    ondrop={handleDrop}
  >
    {#if src}
      <img {src} alt={data.caption || data.title} />
      {#if data.caption}
        <div class="caption">{data.caption}</div>
      {/if}
    {:else}
      <div class="drop-zone">
        <div class="drop-icon"><Camera size={32} strokeWidth={1.5} /></div>
        <div class="drop-text">Drop image here</div>
        
        <div class="drop-actions">
          <button type="button" class="action-btn nodrag" onclick={handlePickImage}>
            <Upload size={14} />
            <span>Upload</span>
          </button>
          
          <button type="button" class="action-btn nodrag" onclick={() => showUrlInput = !showUrlInput}>
            <Link size={14} />
            <span>URL</span>
          </button>
        </div>
        
        {#if showUrlInput}
          <div class="url-input-wrapper">
            <input 
              type="text" 
              class="url-input nodrag"
              placeholder="https://example.com/image.png"
              bind:value={urlInputValue}
              onkeydown={handleUrlKeydown}
            />
            <button type="button" class="url-submit nodrag" onclick={handleUrlSubmit}>
              Add
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</NodeWrapper>

<style>
  .image-content {
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .image-content.dragging-over {
    background: color-mix(in srgb, var(--mf-accent) 10%, transparent);
    border: 2px dashed var(--mf-accent);
    border-radius: 4px;
  }

  .image-content img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 4px;
  }

  .caption {
    margin-top: 8px;
    font-size: 11px;
    color: var(--muted-foreground);
    text-align: center;
  }

  .drop-zone {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 100px;
    gap: 8px;
    color: var(--faint);
  }

  .drop-icon {
    opacity: 0.5;
  }

  .drop-text {
    font-size: 12px;
  }

  .drop-actions {
    display: flex;
    gap: 8px;
    margin-top: 8px;
  }

  .action-btn {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 12px;
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 4px;
    color: inherit;
    font-size: 11px;
    cursor: pointer;
  }

  .action-btn:hover {
    background: color-mix(in srgb, var(--foreground) 10%, transparent);
    border-color: var(--input);
  }

  .url-input-wrapper {
    display: flex;
    gap: 4px;
    margin-top: 8px;
    width: 100%;
    max-width: 250px;
  }

  .url-input {
    flex: 1;
    padding: 6px 8px;
    background: color-mix(in srgb, var(--foreground) 5%, transparent);
    border: 1px solid var(--mf-border-strong);
    border-radius: 4px;
    color: inherit;
    font-size: 11px;
  }

  .url-submit {
    padding: 6px 12px;
    background: var(--mf-accent);
    border: none;
    border-radius: 4px;
    color: white;
    font-size: 11px;
    cursor: pointer;
  }

  .url-submit:hover {
    background: color-mix(in oklab, var(--mf-accent) 88%, black);
  }
</style>

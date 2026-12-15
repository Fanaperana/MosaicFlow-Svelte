<!--
  CodeNode - Content Category
  
  Syntax-highlighted code blocks using CodeMirror.
-->
<script lang="ts">
  import { type NodeProps, type Node } from '@xyflow/svelte';
  import type { CodeNodeData } from './types';
  import { workspace } from '@mosaicflow/node-sdk/store';
  import { Code, Copy, Check } from 'lucide-svelte';
  import { NodeWrapper, Select } from '@mosaicflow/node-sdk';
  import { CodeEditor } from '@mosaicflow/node-sdk/editor';

  type CodeNodeType = Node<CodeNodeData, 'code'>;

  let { data, selected, id }: NodeProps<CodeNodeType> = $props();
  
  let code = $state('');
  let language = $state('javascript');
  let copied = $state(false);
  
  $effect(() => {
    code = data.code || '';
    language = data.language || 'javascript';
  });

  const languages = [
    'javascript', 'typescript', 'python', 'rust', 'go', 'java', 'c', 'cpp',
    'csharp', 'php', 'ruby', 'swift', 'kotlin', 'scala', 'r', 'sql', 'html',
    'css', 'json', 'yaml', 'xml', 'markdown', 'bash', 'shell', 'dockerfile'
  ];

  function handleCodeChange(newCode: string) {
    code = newCode;
    workspace.updateNodeData(id, { code: newCode });
  }

  function handleLanguageChange(next: string) {
    language = next;
    workspace.updateNodeData(id, { language });
  }

  function copyCode() {
    navigator.clipboard.writeText(code);
    copied = true;
    setTimeout(() => {
      copied = false;
    }, 2000);
  }
</script>

<NodeWrapper {data} {selected} {id} nodeType="code" class="code-node" showHeader={true}>
  {#snippet header()}
    <span class="node-icon"><Code size={14} strokeWidth={1.5} /></span>
    <span class="node-title">{data.title}</span>
  {/snippet}
  
  {#snippet headerActions()}
    <Select size="sm" variant="ghost" class="w-[96px]" aria-label="Language" value={language}
      options={languages.map((lang) => ({ value: lang, label: lang }))}
      onchange={handleLanguageChange} />
    <button class="node-action-btn" class:copied onclick={copyCode} title="Copy code">
      {#if copied}
        <Check size={14} strokeWidth={1.5} />
      {:else}
        <Copy size={14} strokeWidth={1.5} />
      {/if}
    </button>
  {/snippet}
  
  <div class="code-editor-wrapper nodrag nowheel">
    <CodeEditor 
      value={code}
      {language}
      onChange={handleCodeChange}
      placeholder="// Enter your code here..."
    />
  </div>
</NodeWrapper>

<style>
  .code-editor-wrapper {
    width: 100%;
    height: 100%;
    min-height: 120px;
  }

  .code-editor-wrapper :global(.code-editor-container) {
    min-height: 120px;
  }

  .code-editor-wrapper :global(.cm-editor) {
    min-height: 120px;
    background: transparent;
  }

  .node-action-btn.copied {
    color: var(--green);
  }
</style>

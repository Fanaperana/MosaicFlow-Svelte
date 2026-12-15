<!--
  The one themed select. Replaces native <select>, whose OS popup ignores the app theme.
  Values are strings; callers convert numbers at the edge.
-->
<script lang="ts">
  import { Select } from 'bits-ui';
  import { Check, ChevronDown } from 'lucide-svelte';
  import { cn } from '$lib/utils.js';
  import type { SelectOption } from './types';

  interface Props {
    value: string;
    options: SelectOption[];
    onchange?: (value: string) => void;
    /** Shown when no option matches the value. */
    placeholder?: string;
    'aria-label'?: string;
    /** `default` is a bordered field; `ghost` blends into a property row until hovered. */
    variant?: 'default' | 'ghost';
    /** `sm` 24px (panels, nodes), `md` 30px (dialogs). */
    size?: 'sm' | 'md';
    disabled?: boolean;
    class?: string;
  }

  let {
    value = $bindable(),
    options,
    onchange,
    placeholder = 'Select…',
    'aria-label': ariaLabel,
    variant = 'default',
    size = 'md',
    disabled = false,
    class: className = '',
  }: Props = $props();

  const selected = $derived(options.find((o) => o.value === value));
  let open = $state(false);

  // Escape closes only the list: window listeners (dialogs, the canvas) must not see it.
  $effect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      open = false;
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  function change(next: string) {
    if (next === value) return;
    value = next;
    onchange?.(next);
  }
</script>

<Select.Root type="single" {value} onValueChange={change} items={options} {disabled} bind:open>
  <Select.Trigger
    aria-label={ariaLabel}
    class={cn(
      'mf-select-trigger nodrag inline-flex w-full min-w-0 items-center justify-between gap-1.5 rounded-md text-left tabular-nums outline-none transition-colors',
      'focus-visible:ring-2 focus-visible:ring-ring/25 disabled:pointer-events-none disabled:opacity-50',
      size === 'sm' ? 'h-6 px-1.5 text-[12.5px]' : 'h-[30px] px-2 text-[12.5px]',
      variant === 'default'
        ? 'border border-input bg-card shadow-xs hover:border-faint/60 data-[state=open]:border-ring'
        : 'border border-transparent bg-transparent hover:bg-hover data-[state=open]:bg-hover',
      className
    )}
  >
    <span class={cn('truncate', !selected && 'text-faint')}>{selected?.label ?? placeholder}</span>
    <ChevronDown class="size-3.5 shrink-0 text-faint" />
  </Select.Trigger>
  <Select.Portal>
    <Select.Content
      sideOffset={4}
      class="mf-select-content z-[10000] max-h-[min(320px,var(--bits-select-content-available-height))] min-w-[var(--bits-select-anchor-width)] overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
    >
      <Select.Viewport>
        {#each options as option (option.value)}
          <Select.Item
            value={option.value}
            label={option.label}
            disabled={option.disabled}
            class="flex h-7 cursor-default select-none items-center gap-2 rounded-md px-2 text-[12.5px] outline-none data-[disabled]:opacity-50 data-[highlighted]:bg-hover"
          >
            {#snippet children({ selected: isSelected })}
              <span class="min-w-0 flex-1 truncate">{option.label}</span>
              {#if isSelected}<Check class="size-3.5 shrink-0 text-signal" />{/if}
            {/snippet}
          </Select.Item>
        {/each}
      </Select.Viewport>
    </Select.Content>
  </Select.Portal>
</Select.Root>

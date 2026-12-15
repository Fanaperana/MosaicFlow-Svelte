<script lang="ts">
  import ColorPicker from 'svelte-awesome-color-picker';
  import tippy, { type Instance } from 'tippy.js';
  import 'tippy.js/dist/tippy.css';
  import { untrack } from 'svelte';
  import { themedColor } from '$lib/components/nodes/_shared/utils';
  
  interface RgbaColor {
    r: number;
    g: number;
    b: number;
    a: number;
  }

  interface Props {
    value: string;
    onchange?: (color: string, rgba?: RgbaColor) => void;
    label?: string;
    size?: 'sm' | 'md';
    showAlpha?: boolean;
  }

  let { 
    value = $bindable('#000000'), 
    onchange,
    label,
    size = 'sm',
    showAlpha = true
  }: Props = $props();

  let buttonRef: HTMLButtonElement | null = $state(null);
  let pickerRef: HTMLDivElement | null = $state(null);
  let tippyInstance: Instance | null = null;
  let lastExternalValue = value;

  // Parse color - support both hex and rgba
  function parseColor(color: string): { hex: string; rgb: RgbaColor } {
    // Check if it's an rgba string
    const rgbaMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (rgbaMatch) {
      const r = parseInt(rgbaMatch[1]);
      const g = parseInt(rgbaMatch[2]);
      const b = parseInt(rgbaMatch[3]);
      const a = rgbaMatch[4] ? parseFloat(rgbaMatch[4]) : 1;
      const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
      return { hex, rgb: { r, g, b, a } };
    }
    // Assume it's a hex color
    const hexMatch = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(color);
    if (hexMatch) {
      return { 
        hex: color.startsWith('#') ? color : `#${color}`, 
        rgb: { 
          r: parseInt(hexMatch[1], 16), 
          g: parseInt(hexMatch[2], 16), 
          b: parseInt(hexMatch[3], 16), 
          a: 1 
        } 
      };
    }
    return { hex: '#000000', rgb: { r: 0, g: 0, b: 0, a: 1 } };
  }

  const initial = parseColor(value);
  let hex = $state(initial.hex);
  let rgb = $state<RgbaColor>(initial.rgb);

  // Only sync when external value changes (not from our own updates)
  $effect(() => {
    const currentValue = value;
    untrack(() => {
      if (currentValue !== lastExternalValue) {
        const parsed = parseColor(currentValue);
        hex = parsed.hex;
        rgb = parsed.rgb;
        lastExternalValue = currentValue;
      }
    });
  });

  // Initialize tippy when refs are available
  $effect(() => {
    if (buttonRef && pickerRef) {
      if (!tippyInstance) {
        tippyInstance = tippy(buttonRef, {
          content: pickerRef,
          interactive: true,
          trigger: 'click',
          placement: 'bottom-start',
          appendTo: () => document.body,
          theme: 'color-picker',
          arrow: false,
          offset: [0, 4],
          maxWidth: 'none',
        });
      }
    }

    return () => {
      if (tippyInstance) {
        tippyInstance.destroy();
        tippyInstance = null;
      }
    };
  });

  function handleInput(event: { hex: string | null; rgb: RgbaColor | null }) {
    if (event.hex && event.rgb) {
      hex = event.hex;
      rgb = event.rgb;
      
      let newValue: string;
      if (showAlpha && event.rgb.a < 1) {
        newValue = `rgba(${event.rgb.r}, ${event.rgb.g}, ${event.rgb.b}, ${event.rgb.a})`;
      } else {
        newValue = event.hex;
      }
      
      lastExternalValue = newValue;
      value = newValue;
      onchange?.(newValue, event.rgb);
    }
  }

  // Display color for button
  const displayColor = $derived(
    rgb.a < 1 ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${rgb.a})` : hex
  );
  // The swatch shows what the canvas renders: stored dark defaults follow the color mode.
  const swatchColor = $derived(rgb.a < 1 ? displayColor : themedColor(hex));
</script>

<div class="flex items-center gap-2">
  {#if label}
    <span class="text-[11px] text-[var(--muted-foreground)] min-w-15">{label}</span>
  {/if}
  
  <button 
    type="button"
    class="relative {size === 'md' ? 'size-8' : 'size-6'} min-w-6 min-h-6 rounded border border-[var(--border)] cursor-pointer p-0 transition-[border-color] duration-150 ease-in-out hover:border-[var(--mf-accent)] color-swatch-btn"
    style="--color: {swatchColor}"
    bind:this={buttonRef}
    title="Click to pick color"
  ></button>
</div>

<!-- Hidden picker content for tippy -->
<div bind:this={pickerRef} class="block!" style="display: none;">
  <ColorPicker
    bind:hex
    bind:rgb
    isAlpha={showAlpha}
    isDialog={false}
    onInput={handleInput}
  />
</div>

<style>
  /* Checkerboard background for transparency indication */
  .color-swatch-btn {
    background-image: 
      linear-gradient(45deg, #ccc 25%, transparent 25%), 
      linear-gradient(-45deg, #ccc 25%, transparent 25%), 
      linear-gradient(45deg, transparent 75%, #ccc 75%), 
      linear-gradient(-45deg, transparent 75%, #ccc 75%);
    background-size: 8px 8px;
    background-position: 0 0, 0 4px, 4px -4px, -4px 0px;
  }

  .color-swatch-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 3px;
    background: var(--color);
  }
</style>

<!-- Global tippy theme styles -->
<svelte:head>
  <style>
    .tippy-box[data-theme~='color-picker'] {
      background: var(--popover);
      border: 1px solid var(--border);
      border-radius: 8px;
      box-shadow: var(--mf-shadow-float);
    }

    .tippy-box[data-theme~='color-picker'] .tippy-content {
      padding: 8px;
    }

    .tippy-box[data-theme~='color-picker'] .wrapper {
      --cp-bg-color: var(--popover);
      --cp-border-color: var(--border);
      --cp-input-color: var(--foreground);
      --cp-button-hover-color: var(--hover);
    }

    .tippy-box[data-theme~='color-picker'] input {
      background: var(--background) !important;
      border: 1px solid var(--border) !important;
      color: var(--foreground) !important;
      border-radius: 4px !important;
      font-family: var(--mf-font-mono) !important;
      font-size: 11px !important;
    }

    .tippy-box[data-theme~='color-picker'] input:focus {
      border-color: var(--mf-accent) !important;
      outline: none !important;
    }

    .tippy-box[data-theme~='color-picker'] .alpha-wrapper,
    .tippy-box[data-theme~='color-picker'] .hue-wrapper {
      border-radius: 4px;
      overflow: hidden;
    }
  </style>
</svelte:head>

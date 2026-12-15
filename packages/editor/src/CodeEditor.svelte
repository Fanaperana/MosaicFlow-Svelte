<!--
  CodeEditor - Syntax-highlighted code editor using CodeMirror
  
  Features:
  - Multi-language syntax highlighting
  - Line numbers
  - Code folding
  - Dark theme optimized for node canvas
-->
<script lang="ts">
  import { EditorState } from '@codemirror/state';
  import { 
    EditorView, 
    drawSelection, 
    highlightActiveLine,
    highlightActiveLineGutter,
    keymap,
    lineNumbers,
    placeholder as placeholderPlugin,
  } from '@codemirror/view';
  import { 
    defaultKeymap, 
    history, 
    historyKeymap, 
    indentWithTab 
  } from '@codemirror/commands';
  import { 
    HighlightStyle,
    syntaxHighlighting, 
    indentOnInput,
    bracketMatching,
    foldGutter,
    foldKeymap,
  } from '@codemirror/language';
  import { languages } from '@codemirror/language-data';
  import { tags as t } from '@lezer/highlight';

  interface Props {
    value?: string;
    language?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
    class?: string;
    readonly?: boolean;
  }

  let { 
    value = '', 
    language = 'javascript',
    onChange = () => {}, 
    placeholder = '// Enter code here...',
    class: className = '',
    readonly = false,
  }: Props = $props();

  let view: EditorView | null = null;
  let isInternalChange = false;
  let loadedLanguage = '';

  // Dark theme highlight style for code
  const codeHighlightStyle = HighlightStyle.define([
    // Comments
    { tag: t.comment, color: 'var(--mf-syn-comment)', fontStyle: 'italic' },
    { tag: t.lineComment, color: 'var(--mf-syn-comment)', fontStyle: 'italic' },
    { tag: t.blockComment, color: 'var(--mf-syn-comment)', fontStyle: 'italic' },
    { tag: t.docComment, color: 'var(--mf-syn-comment)', fontStyle: 'italic' },
    
    // Strings
    { tag: t.string, color: 'var(--mf-syn-string)' },
    { tag: t.special(t.string), color: 'var(--mf-syn-escape)' },
    { tag: t.regexp, color: 'var(--mf-syn-regexp)' },
    
    // Numbers
    { tag: t.number, color: 'var(--mf-syn-number)' },
    { tag: t.integer, color: 'var(--mf-syn-number)' },
    { tag: t.float, color: 'var(--mf-syn-number)' },
    
    // Keywords
    { tag: t.keyword, color: 'var(--mf-syn-keyword)' },
    { tag: t.controlKeyword, color: 'var(--mf-syn-control)' },
    { tag: t.operatorKeyword, color: 'var(--mf-syn-keyword)' },
    { tag: t.definitionKeyword, color: 'var(--mf-syn-keyword)' },
    { tag: t.moduleKeyword, color: 'var(--mf-syn-control)' },
    
    // Operators
    { tag: t.operator, color: 'var(--mf-syn-text)' },
    { tag: t.compareOperator, color: 'var(--mf-syn-text)' },
    { tag: t.arithmeticOperator, color: 'var(--mf-syn-text)' },
    { tag: t.logicOperator, color: 'var(--mf-syn-text)' },
    
    // Functions and variables
    { tag: t.function(t.variableName), color: 'var(--mf-syn-function)' },
    { tag: t.definition(t.variableName), color: 'var(--mf-syn-variable)' },
    { tag: t.variableName, color: 'var(--mf-syn-variable)' },
    { tag: t.local(t.variableName), color: 'var(--mf-syn-variable)' },
    { tag: t.special(t.variableName), color: 'var(--mf-syn-const)' },
    
    // Types and classes
    { tag: t.typeName, color: 'var(--mf-syn-type)' },
    { tag: t.className, color: 'var(--mf-syn-type)' },
    { tag: t.namespace, color: 'var(--mf-syn-type)' },
    { tag: t.macroName, color: 'var(--mf-syn-function)' },
    
    // Properties
    { tag: t.propertyName, color: 'var(--mf-syn-variable)' },
    { tag: t.definition(t.propertyName), color: 'var(--mf-syn-variable)' },
    
    // Tags (HTML/XML)
    { tag: t.tagName, color: 'var(--mf-syn-keyword)' },
    { tag: t.attributeName, color: 'var(--mf-syn-variable)' },
    { tag: t.attributeValue, color: 'var(--mf-syn-string)' },
    
    // Punctuation
    { tag: t.punctuation, color: 'var(--mf-syn-text)' },
    { tag: t.bracket, color: 'var(--mf-syn-bracket)' },
    { tag: t.angleBracket, color: 'var(--mf-syn-angle)' },
    { tag: t.squareBracket, color: 'var(--mf-syn-bracket)' },
    { tag: t.brace, color: 'var(--mf-syn-bracket)' },
    { tag: t.paren, color: 'var(--mf-syn-bracket)' },
    
    // Constants and special
    { tag: t.bool, color: 'var(--mf-syn-keyword)' },
    { tag: t.null, color: 'var(--mf-syn-keyword)' },
    { tag: t.atom, color: 'var(--mf-syn-keyword)' },
    { tag: t.self, color: 'var(--mf-syn-keyword)' },
    
    // Misc
    { tag: t.heading, color: 'var(--mf-syn-keyword)', fontWeight: 'bold' },
    { tag: t.emphasis, fontStyle: 'italic' },
    { tag: t.strong, fontWeight: 'bold' },
    { tag: t.link, color: 'var(--mf-syn-link)', textDecoration: 'underline' },
    { tag: t.invalid, color: 'var(--mf-syn-invalid)' },
  ]);

  // Editor chrome; colours are theme variables from app.css
  const editorTheme = EditorView.theme({
    '&': {
      height: '100%',
      fontSize: '12px',
      backgroundColor: 'transparent',
    },
    '.cm-content': {
      fontFamily: 'var(--mf-font-mono)',
      padding: '4px 0',
      caretColor: 'var(--foreground)',
    },
    '.cm-line': {
      padding: '0 4px 0 0',
    },
    '.cm-cursor': {
      borderLeftColor: 'var(--foreground)',
      borderLeftWidth: '2px',
    },
    '.cm-selectionBackground': {
      backgroundColor: 'color-mix(in srgb, var(--mf-accent) 30%, transparent) !important',
    },
    '&.cm-focused .cm-selectionBackground': {
      backgroundColor: 'color-mix(in srgb, var(--mf-accent) 40%, transparent) !important',
    },
    '.cm-activeLine': {
      backgroundColor: 'color-mix(in srgb, var(--foreground) 3%, transparent)',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'color-mix(in srgb, var(--foreground) 3%, transparent)',
    },
    '.cm-gutters': {
      backgroundColor: 'transparent',
      color: 'var(--faint)',
      border: 'none',
      paddingRight: '4px',
    },
    '.cm-lineNumbers .cm-gutterElement': {
      padding: '0 8px 0 4px',
      minWidth: '32px',
    },
    '.cm-foldGutter .cm-gutterElement': {
      padding: '0 2px',
    },
    '.cm-matchingBracket': {
      backgroundColor: 'rgba(255, 215, 0, 0.2)',
      outline: '1px solid rgba(255, 215, 0, 0.5)',
    },
    '.cm-placeholder': {
      color: 'var(--faint)',
      fontStyle: 'italic',
    },
    '.cm-scroller': {
      overflow: 'auto',
    },
  });

  // Find language by name
  async function getLanguageExtension(langName: string) {
    const normalizedName = langName.toLowerCase();
    
    // Map common language names to CodeMirror language descriptions
    const languageMap: Record<string, string> = {
      'js': 'javascript',
      'ts': 'typescript',
      'py': 'python',
      'rb': 'ruby',
      'sh': 'shell',
      'bash': 'shell',
      'powershell': 'shell',
      'yml': 'yaml',
      'md': 'markdown',
      'htm': 'html',
      'jsx': 'javascript',
      'tsx': 'typescript',
      'c++': 'cpp',
      'c#': 'csharp',
    };
    
    const targetName = languageMap[normalizedName] || normalizedName;
    
    // Find the language in CodeMirror's language data
    const lang = languages.find(l => 
      l.name.toLowerCase() === targetName ||
      l.alias.some(a => a.toLowerCase() === targetName) ||
      l.extensions.some(ext => ext.toLowerCase() === `.${targetName}`)
    );
    
    if (lang) {
      try {
        const support = await lang.load();
        return support;
      } catch (e) {
        console.warn(`Failed to load language: ${langName}`, e);
      }
    }
    
    return null;
  }

  // Svelte action to initialize the editor when DOM is ready
  function initEditor(container: HTMLDivElement) {
    createEditor(container);
    
    return {
      destroy() {
        if (view) {
          view.destroy();
          view = null;
        }
      }
    };
  }

  async function createEditor(container: HTMLDivElement) {
    if (!container || view) return;

    const updateListener = EditorView.updateListener.of((update) => {
      if (update.docChanged && !readonly) {
        isInternalChange = true;
        onChange(update.state.doc.toString());
        isInternalChange = false;
      }
    });

    // Base extensions
    const baseExtensions = [
      lineNumbers(),
      foldGutter(),
      drawSelection(),
      highlightActiveLine(),
      highlightActiveLineGutter(),
      indentOnInput(),
      bracketMatching(),
      history(),
      syntaxHighlighting(codeHighlightStyle),
      editorTheme,
      keymap.of([
        indentWithTab,
        ...defaultKeymap,
        ...historyKeymap,
        ...foldKeymap,
      ]),
      updateListener,
      placeholderPlugin(placeholder),
      EditorView.lineWrapping,
    ];

    if (readonly) {
      baseExtensions.push(EditorState.readOnly.of(true));
    }

    // Try to load the language extension
    const langExtension = await getLanguageExtension(language);
    if (langExtension) {
      baseExtensions.push(langExtension);
    }

    const state = EditorState.create({
      doc: value,
      extensions: baseExtensions,
    });

    view = new EditorView({
      state,
      parent: container,
    });

    loadedLanguage = language;
  }

  // Update language when it changes
  async function updateLanguage(newLang: string) {
    if (!view || newLang === loadedLanguage) return;
    
    // Recreate editor with new language - need container reference
    const parent = view.dom.parentElement;
    const currentValue = view.state.doc.toString();
    view.destroy();
    view = null;
    value = currentValue;
    loadedLanguage = newLang;
    if (parent) {
      await createEditor(parent as HTMLDivElement);
    }
  }

  // Watch for external value changes
  $effect(() => {
    if (view && !isInternalChange) {
      const currentContent = view.state.doc.toString();
      if (value !== currentContent) {
        view.dispatch({
          changes: {
            from: 0,
            to: currentContent.length,
            insert: value,
          },
        });
      }
    }
  });

  // Watch for language changes
  $effect(() => {
    if (language !== loadedLanguage && loadedLanguage !== '') {
      updateLanguage(language);
    }
  });
</script>

<div 
  use:initEditor
  class="code-editor-container {className}"
></div>

<style>
  .code-editor-container {
    width: 100%;
    height: 100%;
    min-height: 60px;
    overflow: hidden;
  }

  .code-editor-container :global(.cm-editor) {
    height: 100%;
  }

  .code-editor-container :global(.cm-scroller) {
    overflow: auto !important;
  }
</style>

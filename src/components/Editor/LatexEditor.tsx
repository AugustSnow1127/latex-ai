import { useRef, useImperativeHandle, forwardRef } from 'react';
import Editor from '@monaco-editor/react';

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  onCompile: () => void;
  isCompiling: boolean;
}

export interface LatexEditorRef {
  insertAtCursor: (text: string) => void;
  replaceSelection: (text: string) => void;
}

export const LatexEditor = forwardRef<LatexEditorRef, LatexEditorProps>(({
  value,
  onChange,
  onCompile,
  isCompiling
}, ref) => {
  const editorRef = useRef<any>(null);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    insertAtCursor: (text: string) => {
      const editor = editorRef.current;
      if (!editor) return;

      const selection = editor.getSelection();
      const position = selection.getStartPosition();

      editor.executeEdits('ai-insert', [{
        range: {
          startLineNumber: position.lineNumber,
          startColumn: position.column,
          endLineNumber: position.lineNumber,
          endColumn: position.column
        },
        text: text
      }]);

      // Move cursor to end of inserted text
      const lines = text.split('\n');
      const lastLine = lines[lines.length - 1];
      editor.setPosition({
        lineNumber: position.lineNumber + lines.length - 1,
        column: lines.length === 1 ? position.column + text.length : lastLine.length + 1
      });

      editor.focus();
    },
    replaceSelection: (text: string) => {
      const editor = editorRef.current;
      if (!editor) return;

      const selection = editor.getSelection();
      editor.executeEdits('ai-replace', [{
        range: selection,
        text: text
      }]);

      editor.focus();
    }
  }));

  const handleEditorDidMount = (editor: any, monaco: any) => {
    editorRef.current = editor;

    // Register LaTeX language
    monaco.languages.register({ id: 'latex' });

    // Define LaTeX syntax highlighting
    monaco.languages.setMonarchTokensProvider('latex', {
      tokenizer: {
        root: [
          // LaTeX commands
          [/[\\][a-zA-Z]+/, 'keyword'],
          // Braces
          [/[{}]/, 'delimiter.bracket'],
          // Square brackets (optional arguments)
          [/\[\]/, 'delimiter.square'],
          // Comments
          [/%.*$/, 'comment'],
          // Math environments
          [/(\\begin|\\end)\{.*\}/, 'keyword'],
          // Special symbols
          [/[\\$&%#{}]/, 'operator'],
        ],
      },
    });

    // Set up LaTeX theme
    monaco.editor.defineTheme('latex-theme', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'keyword', foreground: '0F4B8E' },
        { token: 'delimiter.bracket', foreground: 'A31515' },
        { token: 'delimiter.square', foreground: '795E26' },
        { token: 'comment', foreground: '008000', fontStyle: 'italic' },
        { token: 'operator', foreground: '000000' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.foreground': '#000000',
      },
    });

    // Apply theme
    monaco.editor.setTheme('latex-theme');

    // Set language to LaTeX
    monaco.editor.setModelLanguage(editor.getModel(), 'latex');

    // Add compile shortcut (Ctrl/Cmd + Enter)
    editor.addCommand(
      monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter,
      () => onCompile()
    );

    // Set up LaTeX completion
    monaco.languages.registerCompletionItemProvider('latex', {
      provideCompletionItems: (model: any, position: any) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };

        const suggestions = [
          {
            label: '\\documentclass',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\documentclass{${1:article}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\begin{document}',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\begin{document}\n${1}\n\\end{document}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\section',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\section{${1}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\subsection',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\subsection{${1}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\frac',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\frac{${1:numerator}}{${2:denominator}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\usepackage',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\usepackage{${1}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\title',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\title{${1}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\author',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\author{${1}}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
          {
            label: '\\maketitle',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\maketitle',
            range,
          },
          {
            label: '\\begin{equation}',
            kind: monaco.languages.CompletionItemKind.Keyword,
            insertText: '\\begin{equation}\n${1}\n\\end{equation}',
            insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
            range,
          },
        ];

        return { suggestions };
      },
    });
  };

  return (
    <div className="editor-container" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div className="editor-toolbar" style={{
        padding: '8px 16px',
        borderBottom: '1px solid #e1e5e9',
        backgroundColor: '#f8f9fa',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <button
          onClick={onCompile}
          disabled={isCompiling}
          className={`compile-button ${isCompiling ? 'compiling' : ''}`}
          style={{
            padding: '6px 16px',
            backgroundColor: isCompiling ? '#6c757d' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isCompiling ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'background-color 0.2s'
          }}
        >
          {isCompiling ? 'Compiling...' : 'Compile'}
        </button>
        <span style={{ fontSize: '12px', color: '#6c757d' }}>
          Press Ctrl+Enter to compile
        </span>
      </div>

      {/* Monaco Editor */}
      <div style={{ flex: 1 }}>
        <Editor
          height="100%"
          language="latex"
          value={value}
          onChange={(newValue) => onChange(newValue || '')}
          onMount={handleEditorDidMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            wordWrap: 'on',
            automaticLayout: true,
            scrollBeyondLastLine: false,
            renderWhitespace: 'selection',
            suggestOnTriggerCharacters: true,
            quickSuggestions: true,
            parameterHints: { enabled: true },
            tabSize: 2,
            insertSpaces: true,
          }}
        />
      </div>
    </div>
  );
});

LatexEditor.displayName = 'LatexEditor';
// Monaco Editor wrapper with lazy loading and lite fallback
import { useState, useEffect, Suspense, lazy } from 'react';
import type { Language, EditorSettings } from '@/types';
import { getMonacoLanguage } from '@/lib/languages';
import { Skeleton } from '@/components/ui/skeleton';

// Lazy load Monaco to keep initial bundle small
const MonacoEditor = lazy(() => import('@monaco-editor/react'));

interface CodeEditorProps {
  value: string;
  language: Language;
  settings: EditorSettings;
  onChange: (value: string) => void;
  onRun: () => void;
}

// Lite mode textarea fallback
function LiteEditor({
  value,
  onChange,
  onRun,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
          e.preventDefault();
          onRun();
        }
      }}
      className="w-full h-full resize-none border-0 outline-none p-4 font-mono text-sm leading-relaxed bg-transparent text-inherit"
      spellCheck={false}
      autoComplete="off"
      placeholder="Write your code here... (Ctrl+Enter to run)"
    />
  );
}

// Loading skeleton for Monaco
function EditorSkeleton() {
  return (
    <div className="w-full h-full p-4 space-y-2">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-4 w-4/5" />
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-4 w-2/3" />
    </div>
  );
}

export default function CodeEditor({
  value,
  language,
  settings,
  onChange,
  onRun,
}: CodeEditorProps) {
  const [useLite, setUseLite] = useState(false);
  const [monacoLoaded, setMonacoLoaded] = useState(false);

  // If Monaco takes too long, fall back to lite mode
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!monacoLoaded) {
        setUseLite(true);
      }
    }, 5000);
    return () => clearTimeout(timer);
  }, [monacoLoaded]);

  const handleEditorChange = (newValue: string | undefined) => {
    onChange(newValue || '');
  };

  const handleEditorMount = () => {
    setMonacoLoaded(true);
  };

  const monacoLang = getMonacoLanguage(language);

  if (useLite) {
    return <LiteEditor value={value} onChange={onChange} onRun={onRun} />;
  }

  return (
    <div className="w-full h-full">
      <Suspense fallback={<EditorSkeleton />}>
        <MonacoEditor
          value={value}
          language={monacoLang}
          theme={settings.theme === 'dark' ? 'vs-dark' : 'vs'}
          onChange={handleEditorChange}
          onMount={handleEditorMount}
          options={{
            fontSize: settings.fontSize,
            tabSize: settings.tabSize,
            wordWrap: settings.wordWrap ? 'on' : 'off',
            minimap: { enabled: settings.minimap },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Menlo', monospace",
            fontLigatures: true,
            renderWhitespace: 'selection',
            lineNumbers: 'on',
            folding: true,
            bracketPairColorization: { enabled: true },
            guides: {
              bracketPairs: true,
              indentation: true,
            },
            scrollbar: {
              useShadows: false,
              verticalHasArrows: false,
              horizontalHasArrows: false,
              vertical: 'auto',
              horizontal: 'auto',
            },
            padding: { top: 16 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
          }}
        />
      </Suspense>
    </div>
  );
}

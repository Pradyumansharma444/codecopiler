// Output panel with Console, Plots, and AI Error tabs
import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
  Terminal,
  Image,
  Sparkles,
  Copy,
  Check,
  XCircle,
  Clock,
} from 'lucide-react';
import type { ExecutionResult, AIErrorExplanation } from '@/types';

interface OutputPanelProps {
  result: ExecutionResult | null;
  isRunning: boolean;
  aiExplanation: AIErrorExplanation | null;
  onExplainError: () => void;
}

export default function OutputPanel({
  result,
  isRunning,
  aiExplanation,
  onExplainError,
}: OutputPanelProps) {
  const [activeTab, setActiveTab] = useState('console');
  const [copied, setCopied] = useState(false);

  const copyOutput = () => {
    if (result?.stdout) {
      navigator.clipboard.writeText(result.stdout);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Auto-switch to plots tab if there are images
  if (result?.images.length && activeTab === 'console') {
    setActiveTab('plots');
  }

  // Auto-switch to AI tab if there's an error
  if (result?.stderr && !aiExplanation && activeTab === 'console') {
    // Will show error in console tab
  }

  return (
    <div className="h-full flex flex-col bg-background border-t md:border-t-0 md:border-l border-border">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-background">
          <TabsList className="bg-transparent h-8 p-0 gap-1">
            <TabsTrigger
              value="console"
              className="data-[state=active]:bg-muted data-[state=active]:text-foreground text-muted-foreground px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Terminal className="w-3.5 h-3.5" />
              Console
              {result && (
                <span
                  className={`ml-1 w-1.5 h-1.5 rounded-full ${
                    result.stderr ? 'bg-destructive' : 'bg-green-500'
                  }`}
                />
              )}
            </TabsTrigger>
            {result && result.images.length > 0 && (
              <TabsTrigger
                value="plots"
                className="data-[state=active]:bg-muted data-[state=active]:text-foreground text-muted-foreground px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all"
              >
                <Image className="w-3.5 h-3.5" />
                Plots
                <span className="ml-1 bg-muted-foreground/10 text-muted-foreground rounded-full px-1.5 py-0 text-[10px] font-mono">
                  {result.images.length}
                </span>
              </TabsTrigger>
            )}
            {(result?.stderr || aiExplanation) && (
              <TabsTrigger
                value="ai"
                className="data-[state=active]:bg-muted data-[state=active]:text-foreground text-muted-foreground px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-current" />
                AI Help
              </TabsTrigger>
            )}
          </TabsList>

          <div className="flex items-center gap-2">
            {result && (
              <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-mono">
                <Clock className="w-3 h-3" />
                {result.executionTime}ms
              </span>
            )}
            {result?.stdout && (
              <Button
                variant="ghost"
                size="sm"
                className="h-6 px-2 text-[10px] text-muted-foreground hover:text-foreground hover:bg-muted"
                onClick={copyOutput}
              >
                {copied ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </Button>
            )}
          </div>
        </div>

        <TabsContent value="console" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 font-mono text-xs leading-relaxed">
              {isRunning ? (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="w-3 h-3 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                  Running...
                </div>
              ) : result ? (
                <>
                  {result.stdout && (
                    <pre className="text-foreground whitespace-pre-wrap break-words">
                      {result.stdout}
                    </pre>
                  )}
                  {result.stderr && (
                    <pre className="text-destructive whitespace-pre-wrap break-words mt-2 pt-2 border-t border-destructive/10">
                      {result.stderr}
                    </pre>
                  )}
                  {!result.stdout && !result.stderr && (
                    <span className="text-muted-foreground">
                      Program finished with exit code {result.exitCode}
                    </span>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-48 text-muted-foreground/60">
                  <Terminal className="w-8 h-8 mb-2 opacity-40" />
                  <p className="text-sm font-medium">Click Run to see output</p>
                  <p className="text-[10px] mt-1 font-mono">Ctrl + Enter to execute</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="plots" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3 space-y-3">
              {result?.images.map((img, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-border overflow-hidden bg-card shadow-sm animate-in fade-in-50 duration-200"
                >
                  <div className="px-3 py-2 bg-muted border-b border-border flex items-center justify-between">
                    <span className="text-[10px] font-bold text-muted-foreground font-mono">
                      Figure {i + 1}
                    </span>
                    <a
                      href={img}
                      download={`plot-${i + 1}.png`}
                      className="text-[10px] font-bold text-accent hover:underline"
                    >
                      Download
                    </a>
                  </div>
                  <img
                    src={img}
                    alt={`Plot ${i + 1}`}
                    className="w-full max-h-96 object-contain p-2"
                  />
                </div>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="ai" className="flex-1 m-0">
          <ScrollArea className="h-full">
            <div className="p-3">
              {aiExplanation ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-muted border border-border shadow-sm">
                    <Sparkles className="w-5 h-5 text-amber-500 mt-0.5 shrink-0 fill-current" />
                    <div>
                      <h4 className="text-sm font-serif font-bold text-foreground mb-1">
                        {aiExplanation.summary}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {aiExplanation.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-green-500/5 border border-green-500/15 shadow-sm">
                    <h5 className="text-xs font-bold text-green-600 dark:text-green-400 mb-1.5 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                      <Check className="w-3.5 h-3.5" />
                      Suggested Fix
                    </h5>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {aiExplanation.suggestion}
                    </p>
                  </div>

                  {result?.stderr && (
                    <div className="p-3.5 rounded-xl bg-destructive/5 border border-destructive/15 shadow-sm">
                      <h5 className="text-xs font-bold text-destructive mb-1.5 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                        <XCircle className="w-3.5 h-3.5" />
                        Original Error
                      </h5>
                      <pre className="text-[10px] text-destructive/80 whitespace-pre-wrap font-mono">
                        {result.stderr}
                      </pre>
                    </div>
                  )}
                </div>
              ) : result?.stderr ? (
                <div className="text-center py-10 px-4">
                  <Sparkles className="w-10 h-10 text-amber-500 mx-auto mb-3 opacity-60 fill-current" />
                  <p className="text-sm font-medium text-foreground mb-1">
                    Want help understanding this error?
                  </p>
                  <p className="text-xs text-muted-foreground mb-4">
                    Let CodeCraft AI analyze this trace and suggest a clean fix.
                  </p>
                  <Button
                    size="sm"
                    onClick={onExplainError}
                    className="bg-accent text-accent-foreground hover:opacity-90 font-semibold rounded-lg shadow-sm border-none px-4"
                  >
                    <Sparkles className="w-3.5 h-3.5 mr-1.5 fill-current" />
                    Explain Error
                  </Button>
                </div>
              ) : null}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// CodeCraft — Online Multi-Language Code Compiler & Runner
// Main application component
import { useState, useCallback, useEffect } from 'react';
import { Toaster, toast } from 'sonner';
import { FolderClosed, Code2, Play, Settings } from 'lucide-react';
import TopToolbar from '@/components/TopToolbar';
import FileSidebar from '@/components/FileSidebar';
import CodeEditor from '@/components/CodeEditor';
import OutputPanel from '@/components/OutputPanel';
import StatusBar from '@/components/StatusBar';
import LoadingScreen from '@/components/LoadingScreen';
import { useProject } from '@/hooks/useProject';
import { useTheme } from '@/hooks/useTheme';
import { useMobile } from '@/hooks/useMobile';
import { runCode, initializeRunner, isRunnerInitialized } from '@/runners';
import { explainError } from '@/lib/errorExplainer';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import type { ExecutionResult, AIErrorExplanation, Language } from '@/types';
import './App.css';

export default function App() {
  const { isMobile } = useMobile();
  const { theme, toggleTheme } = useTheme();
  const {
    project,
    isLoaded,
    setLanguage,
    updateFile,
    setActiveFile,
    addFile,
    deleteFile,
    renameFile,
    updateSettings,
    getShareUrl,
    getActiveFile,
  } = useProject();

  const handleToggleTheme = useCallback(() => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    updateSettings({ theme: nextTheme });
  }, [theme, toggleTheme, updateSettings]);

  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [aiExplanation, setAiExplanation] = useState<AIErrorExplanation | null>(null);
  const [showLoading, setShowLoading] = useState(true);
  const [mobileTab, setMobileTab] = useState<'files' | 'editor' | 'output' | 'settings'>('editor');
  const [runnerReady, setRunnerReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);

  const activeFile = getActiveFile();

  // Initialize runner on language change
  useEffect(() => {
    if (!project) return;

    const lang = project.language;
    if (['javascript', 'sql'].includes(lang)) {
      setRunnerReady(true);
      return;
    }

    if (!isRunnerInitialized(lang) && !isInitializing) {
      setRunnerReady(false);
    }
  }, [project?.language]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        handleRun();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeFile, project]);

  const handleRun = useCallback(async () => {
    if (!project || !activeFile || isRunning) return;

    setIsRunning(true);
    setResult(null);
    setAiExplanation(null);

    try {
      // Initialize runner if needed
      if (!isRunnerInitialized(project.language)) {
        setIsInitializing(true);
        toast.loading(`Loading ${project.language} engine...`, {
          duration: 30000,
        });

        try {
          await initializeRunner(project.language);
          setRunnerReady(true);
          toast.dismiss();
          toast.success(`${project.language} engine ready!`);
        } catch (err: any) {
          toast.dismiss();
          toast.error(`Failed to load ${project.language}: ${err.message}`);
          setIsRunning(false);
          setIsInitializing(false);
          return;
        }
        setIsInitializing(false);
      }

      const executionResult = await runCode(
        project.language,
        activeFile.content,
        '',
        project.files
      );

      setResult(executionResult);

      if (executionResult.stderr) {
        // Auto-explain error
        const explanation = await explainError(
          executionResult.stderr,
          activeFile.content,
          project.language,
          navigator.onLine
        );
        setAiExplanation(explanation);
      }

      // Switch to output on mobile
      if (isMobile) {
        setMobileTab('output');
      }
    } catch (error: any) {
      toast.error('Execution failed: ' + error.message);
      setResult({
        stdout: '',
        stderr: error.message || 'Unknown error',
        images: [],
        exitCode: 1,
        executionTime: 0,
      });
    } finally {
      setIsRunning(false);
    }
  }, [project, activeFile, isRunning, isMobile]);

  const handleLanguageChange = useCallback(
    (lang: Language) => {
      setLanguage(lang);
      setResult(null);
      setAiExplanation(null);
      toast.info(`Switched to ${lang}`);
    },
    [setLanguage]
  );

  const handleFileChange = useCallback(
    (content: string) => {
      if (!activeFile) return;
      updateFile(activeFile.id, content);
    },
    [activeFile, updateFile]
  );

  const handleExplainError = useCallback(async () => {
    if (!result?.stderr || !activeFile) return;

    toast.loading('Analyzing error...');
    const explanation = await explainError(
      result.stderr,
      activeFile.content,
      project?.language || 'python',
      true
    );
    toast.dismiss();
    setAiExplanation(explanation);
  }, [result, activeFile, project?.language]);

  // Show loading screen on first load
  if (showLoading) {
    return (
      <LoadingScreen
        language={project?.language || 'python'}
        onComplete={() => setShowLoading(false)}
      />
    );
  }

  if (!isLoaded || !project) {
    return (
      <div className="h-screen w-screen bg-[#0d1117] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#58a6ff] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div
      className={`h-screen w-screen flex flex-col overflow-hidden ${
        theme === 'dark' ? 'dark' : ''
      }`}
      data-theme={theme}
    >
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#161b22',
            border: '1px solid #30363d',
            color: '#e6edf3',
          },
        }}
      />

      {/* Top Toolbar */}
      <TopToolbar
        language={project.language}
        settings={project.settings}
        isRunning={isRunning}
        onLanguageChange={handleLanguageChange}
        onRun={handleRun}
        onSettingsChange={updateSettings}
        onToggleTheme={handleToggleTheme}
        shareUrl={getShareUrl()}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* File Sidebar - hidden on mobile */}
        {!isMobile && (
          <div className="w-52 shrink-0">
            <FileSidebar
              files={project.files}
              activeFileId={project.activeFileId}
              language={project.language}
              onSelectFile={setActiveFile}
              onAddFile={addFile}
              onDeleteFile={deleteFile}
              onRenameFile={renameFile}
            />
          </div>
        )}

        {/* Editor + Output */}
        {isMobile ? (
          /* Mobile: Screen layouts with Bottom Navigation Dock */
          <div className="flex-1 flex flex-col relative overflow-hidden bg-background">
            {/* Mobile Content Switcher */}
            {mobileTab === 'files' && (
              <div className="flex-1 overflow-hidden mobile-padded-content">
                <FileSidebar
                  files={project.files}
                  activeFileId={project.activeFileId}
                  language={project.language}
                  onSelectFile={(id) => {
                    setActiveFile(id);
                    setMobileTab('editor'); // Auto-switch to editor when selecting file
                  }}
                  onAddFile={addFile}
                  onDeleteFile={deleteFile}
                  onRenameFile={renameFile}
                />
              </div>
            )}

            {mobileTab === 'editor' && (
              <div className="flex-1 overflow-hidden mobile-padded-content">
                {activeFile ? (
                  <CodeEditor
                    value={activeFile.content}
                    language={project.language}
                    settings={project.settings}
                    onChange={handleFileChange}
                    onRun={handleRun}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center">
                    <FolderClosed className="w-12 h-12 mb-3 opacity-40" />
                    <p className="text-sm font-medium">No active file</p>
                    <button
                      onClick={() => setMobileTab('files')}
                      className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-xs font-semibold"
                    >
                      Select a File
                    </button>
                  </div>
                )}
              </div>
            )}

            {mobileTab === 'output' && (
              <div className="flex-1 overflow-hidden mobile-padded-content flex flex-col">
                <OutputPanel
                  result={result}
                  isRunning={isRunning}
                  aiExplanation={aiExplanation}
                  onExplainError={handleExplainError}
                />
              </div>
            )}

            {mobileTab === 'settings' && (
              <div className="flex-1 overflow-y-auto mobile-padded-content p-6 space-y-6">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Settings</h2>
                  <p className="text-xs text-muted-foreground mt-1">Configure your editor workspace</p>
                </div>
                
                <div className="space-y-6">
                  {/* Font Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Font Size</span>
                      <span className="text-sm font-semibold text-foreground">{project.settings.fontSize}px</span>
                    </div>
                    <Slider
                      value={[project.settings.fontSize]}
                      onValueChange={([v]) => updateSettings({ fontSize: v })}
                      min={10}
                      max={24}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  {/* Tab Size */}
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Tab Size</span>
                      <span className="text-sm font-semibold text-foreground">{project.settings.tabSize} spaces</span>
                    </div>
                    <Slider
                      value={[project.settings.tabSize]}
                      onValueChange={([v]) => updateSettings({ tabSize: v })}
                      min={2}
                      max={8}
                      step={1}
                      className="w-full"
                    />
                  </div>

                  <hr className="border-border" />

                  {/* Toggles */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Word Wrap</span>
                      <Switch
                        checked={project.settings.wordWrap}
                        onCheckedChange={(v) => updateSettings({ wordWrap: v })}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Minimap</span>
                      <Switch
                        checked={project.settings.minimap}
                        onCheckedChange={(v) => updateSettings({ minimap: v })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Floating Navigation Dock (from User screenshot) */}
            <div className="mobile-nav-container">
              <div className="mobile-nav-dock">
                <button
                  onClick={() => setMobileTab('files')}
                  className={`mobile-nav-item ${mobileTab === 'files' ? 'active' : ''}`}
                >
                  <FolderClosed className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setMobileTab('editor')}
                  className={`mobile-nav-item ${mobileTab === 'editor' ? 'active' : ''}`}
                >
                  <Code2 className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setMobileTab('output')}
                  className={`mobile-nav-item ${mobileTab === 'output' ? 'active' : ''}`}
                >
                  <Play className="w-5 h-5" />
                  {result && (
                    <span
                      className={`absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full ${
                        result.stderr ? 'bg-[#f85149]' : 'bg-[#3fb950]'
                      }`}
                    />
                  )}
                </button>
                <button
                  onClick={() => setMobileTab('settings')}
                  className={`mobile-nav-item ${mobileTab === 'settings' ? 'active' : ''}`}
                >
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Desktop: Split layout */
          <>
            {/* Editor */}
            <div className="flex-1 overflow-hidden">
              {activeFile && (
                <CodeEditor
                  value={activeFile.content}
                  language={project.language}
                  settings={project.settings}
                  onChange={handleFileChange}
                  onRun={handleRun}
                />
              )}
            </div>

            {/* Output Panel */}
            <div className="w-[420px] shrink-0">
              <OutputPanel
                result={result}
                isRunning={isRunning}
                aiExplanation={aiExplanation}
                onExplainError={handleExplainError}
              />
            </div>
          </>
        )}
      </div>

      {/* Status Bar */}
      {!isMobile && (
        <StatusBar
          language={project.language}
          isRunning={isRunning}
          runnerReady={runnerReady}
          fileName={activeFile?.name || 'untitled'}
        />
      )}
    </div>
  );
}

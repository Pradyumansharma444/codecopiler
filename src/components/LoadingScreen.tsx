// Loading screen with progress bar for heavy assets
import { useEffect, useState } from 'react';
import { Code2, Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  language: string;
  onComplete: () => void;
}

export default function LoadingScreen({
  language,
  onComplete,
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing...');

  useEffect(() => {
    const steps = [
      { progress: 10, status: 'Loading core components...', delay: 300 },
      { progress: 25, status: 'Preparing editor...', delay: 500 },
      { progress: 40, status: `Loading ${language} engine...`, delay: 800 },
      { progress: 60, status: 'Setting up runtime...', delay: 400 },
      { progress: 80, status: 'Almost ready...', delay: 300 },
      { progress: 100, status: 'Ready!', delay: 200 },
    ];

    let timeout: ReturnType<typeof setTimeout>;
    let currentStep = 0;

    const runStep = () => {
      if (currentStep >= steps.length) {
        timeout = setTimeout(() => onComplete(), 300);
        return;
      }

      const step = steps[currentStep];
      timeout = setTimeout(() => {
        setProgress(step.progress);
        setStatus(step.status);
        currentStep++;
        runStep();
      }, step.delay);
    };

    runStep();

    return () => clearTimeout(timeout);
  }, [language, onComplete]);

  return (
    <div className="fixed inset-0 bg-[#0d1117] flex flex-col items-center justify-center z-50">
      <div className="w-full max-w-sm px-8 space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#58a6ff] to-[#a371f7] flex items-center justify-center shadow-lg shadow-[#58a6ff]/20">
            <Code2 className="w-8 h-8 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-[#e6edf3]">CodeCraft</h1>
            <p className="text-sm text-[#8b949e] mt-1">
              Online Multi-Language Compiler
            </p>
          </div>
        </div>

        {/* Progress */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#8b949e] flex items-center gap-1.5">
              {progress < 100 ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : null}
              {status}
            </span>
            <span className="text-[#484f58]">{progress}%</span>
          </div>
          <div className="h-1.5 bg-[#21262d] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#58a6ff] to-[#a371f7] rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Features */}
        <div className="text-center space-y-1.5">
          <p className="text-[10px] text-[#484f58]">
            13 Languages • WebAssembly Powered • Zero Backend
          </p>
          <p className="text-[10px] text-[#484f58]">
            100% Free • Open Source • Privacy First
          </p>
        </div>
      </div>
    </div>
  );
}

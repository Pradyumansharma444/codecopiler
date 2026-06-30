// Status bar showing engine status, cursor position, etc.
import { Circle, Zap, Wifi, WifiOff } from 'lucide-react';
import type { Language } from '@/types';
import { languageConfigs } from '@/lib/languages';
import { useState, useEffect } from 'react';

interface StatusBarProps {
  language: Language;
  isRunning: boolean;
  runnerReady: boolean;
  fileName: string;
}

export default function StatusBar({
  language,
  isRunning,
  runnerReady,
  fileName,
}: StatusBarProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const config = languageConfigs[language];

  return (
    <footer className="h-6 bg-[#161b22] border-t border-[#30363d] flex items-center px-3 text-[10px] text-[#484f58] shrink-0">
      <div className="flex items-center gap-3">
        {/* Language */}
        <span className="flex items-center gap-1">
          <Zap className="w-3 h-3" />
          {config?.name || language}
        </span>

        {/* Engine Status */}
        <span className="flex items-center gap-1">
          <Circle
            className={`w-2.5 h-2.5 ${
              isRunning
                ? 'text-[#d29922] fill-[#d29922]'
                : runnerReady
                ? 'text-[#3fb950] fill-[#3fb950]'
                : 'text-[#484f58]'
            }`}
          />
          {isRunning ? 'Running' : runnerReady ? 'Ready' : 'Idle'}
        </span>

        {/* File */}
        <span className="hidden sm:inline">{fileName}</span>
      </div>

      <div className="flex-1" />

      <div className="flex items-center gap-3">
        {/* Connection */}
        <span className="flex items-center gap-1">
          {isOnline ? (
            <Wifi className="w-3 h-3 text-[#3fb950]" />
          ) : (
            <WifiOff className="w-3 h-3 text-[#f85149]" />
          )}
        </span>

        {/* UTF-8 */}
        <span>UTF-8</span>

        {/* Copyright */}
        <span className="hidden sm:inline">CodeCraft</span>
      </div>
    </footer>
  );
}

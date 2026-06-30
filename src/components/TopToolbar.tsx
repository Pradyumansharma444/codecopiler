// Top toolbar with brand, language selector, run button, share, settings
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Play,
  Share2,
  Settings,
  Sun,
  Moon,
  Code2,
  Loader2,
  Check,
  Copy,
} from 'lucide-react';
import type { Language, EditorSettings } from '@/types';
import { languageConfigs } from '@/lib/languages';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface TopToolbarProps {
  language: Language;
  settings: EditorSettings;
  isRunning: boolean;
  onLanguageChange: (lang: Language) => void;
  onRun: () => void;
  onSettingsChange: (settings: Partial<EditorSettings>) => void;
  onToggleTheme: () => void;
  shareUrl: string;
}

export default function TopToolbar({
  language,
  settings,
  isRunning,
  onLanguageChange,
  onRun,
  onSettingsChange,
  onToggleTheme,
  shareUrl,
}: TopToolbarProps) {
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const languages = Object.values(languageConfigs);

  return (
    <header className="h-14 bg-background border-b border-border flex items-center px-4 gap-3 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2 mr-3">
        <div className="w-8 h-8 rounded-lg bg-accent text-accent-foreground flex items-center justify-center shadow-sm">
          <Code2 className="w-4 h-4" />
        </div>
        <span className="font-serif font-bold italic text-foreground text-base tracking-tight hidden sm:inline">
          CodeCraft
        </span>
      </div>

      {/* Language Selector */}
      <Select value={language} onValueChange={(v) => onLanguageChange(v as Language)}>
        <SelectTrigger className="h-9 w-[140px] sm:w-[180px] bg-card border-border text-foreground text-xs rounded-lg shadow-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-card border-border">
          {languages.map((lang) => (
            <SelectItem
              key={lang.id}
              value={lang.id}
              className="text-xs text-foreground focus:bg-muted focus:text-foreground cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <span>{lang.name}</span>
                <span className="text-muted-foreground text-[10px]">{lang.loadSize}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Run Button */}
      <Button
        size="sm"
        onClick={onRun}
        disabled={isRunning}
        className="h-9 px-4 bg-accent hover:opacity-95 text-accent-foreground text-xs font-semibold gap-1.5 rounded-lg shadow-sm transition-all"
      >
        {isRunning ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Play className="w-3.5 h-3.5 fill-current" />
        )}
        <span className="hidden sm:inline">Run</span>
        <kbd className="hidden md:inline-flex items-center gap-1 px-1 py-0.5 bg-accent-foreground/10 rounded text-[9px] font-mono">
          Ctrl+Enter
        </kbd>
      </Button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1.5">
        {/* Share */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground max-w-md rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-serif font-bold">Share Code</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Copy this link to share your code with others. The entire
                project is compressed into the URL.
              </p>
              <div className="flex gap-2">
                <div className="flex-1 p-3 rounded-lg bg-background border border-border text-xs text-muted-foreground break-all font-mono">
                  {shareUrl.length > 80
                    ? shareUrl.substring(0, 80) + '...'
                    : shareUrl}
                </div>
              </div>
              <Button
                onClick={handleCopy}
                className="w-full bg-accent text-accent-foreground hover:opacity-90 font-semibold"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Link
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Settings */}
        <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground max-w-sm rounded-xl">
            <DialogHeader>
              <DialogTitle className="text-base font-serif font-bold">Editor Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Font Size */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label className="text-sm text-muted-foreground font-medium">Font Size</Label>
                  <span className="text-sm font-semibold text-foreground">
                    {settings.fontSize}px
                  </span>
                </div>
                <Slider
                  value={[settings.fontSize]}
                  onValueChange={([v]) =>
                    onSettingsChange({ fontSize: v })
                  }
                  min={10}
                  max={24}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Tab Size */}
              <div className="space-y-3">
                <div className="flex justify-between">
                  <Label className="text-sm text-muted-foreground font-medium">Tab Size</Label>
                  <span className="text-sm font-semibold text-foreground">
                    {settings.tabSize} spaces
                  </span>
                </div>
                <Slider
                  value={[settings.tabSize]}
                  onValueChange={([v]) =>
                    onSettingsChange({ tabSize: v })
                  }
                  min={2}
                  max={8}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Toggles */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-sm text-muted-foreground font-medium">Word Wrap</Label>
                  <Switch
                    checked={settings.wordWrap}
                    onCheckedChange={(v) =>
                      onSettingsChange({ wordWrap: v })
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label className="text-sm text-muted-foreground font-medium">Minimap</Label>
                  <Switch
                    checked={settings.minimap}
                    onCheckedChange={(v) =>
                      onSettingsChange({ minimap: v })
                    }
                  />
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Theme Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleTheme}
          className="h-9 w-9 p-0 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
        >
          {settings.theme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </Button>
      </div>
    </header>
  );
}

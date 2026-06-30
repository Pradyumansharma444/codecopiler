// File sidebar with tree view, create/rename/delete
import { useState, useRef } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  FileCode,
  Plus,
  Trash2,
  Edit3,
  File,
} from 'lucide-react';
import type { ProjectFile, Language } from '@/types';
import { getLanguageConfig } from '@/lib/languages';

interface FileSidebarProps {
  files: ProjectFile[];
  activeFileId: string;
  language: Language;
  onSelectFile: (id: string) => void;
  onAddFile: (name: string) => void;
  onDeleteFile: (id: string) => void;
  onRenameFile: (id: string, name: string) => void;
}

export default function FileSidebar({
  files,
  activeFileId,
  language,
  onSelectFile,
  onAddFile,
  onDeleteFile,
  onRenameFile,
}: FileSidebarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAddFile = () => {
    if (newFileName.trim()) {
      onAddFile(newFileName.trim());
      setNewFileName('');
      setIsAdding(false);
    }
  };

  const handleRename = (id: string) => {
    if (renameValue.trim()) {
      onRenameFile(id, renameValue.trim());
      setRenamingId(null);
      setRenameValue('');
    }
  };

  const startRename = (file: ProjectFile) => {
    setRenamingId(file.id);
    setRenameValue(file.name);
  };

  return (
    <div className="w-full h-full bg-background border-r border-border flex flex-col">
      <div className="flex items-center justify-between px-3 py-3 border-b border-border">
        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider font-mono">
          Explorer
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
          onClick={() => {
            setIsAdding(true);
            setTimeout(() => inputRef.current?.focus(), 100);
          }}
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="py-2">
          {files.map((file) => (
            <div
              key={file.id}
              className={`group flex items-center gap-2.5 px-3 py-2 cursor-pointer text-sm transition-colors border-l-2 ${
                file.id === activeFileId
                  ? 'bg-accent/10 border-accent text-foreground font-semibold'
                  : 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
              }`}
              onClick={() => onSelectFile(file.id)}
            >
              {renamingId === file.id ? (
                <div className="flex-1 flex items-center gap-1">
                  <FileCode className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                  <Input
                    ref={inputRef}
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRename(file.id);
                      if (e.key === 'Escape') setRenamingId(null);
                    }}
                    onBlur={() => handleRename(file.id)}
                    className="h-6 py-0.5 px-1.5 text-xs bg-card border-border text-foreground rounded font-sans"
                    autoFocus
                  />
                </div>
              ) : (
                <>
                  <FileCode className="w-3.5 h-3.5 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate text-xs font-medium">{file.name}</span>
                  {file.isEntryPoint && (
                    <span className="text-[9px] bg-accent/20 text-foreground px-1.5 py-0.5 rounded font-mono font-bold scale-90">
                      main
                    </span>
                  )}
                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground hover:bg-muted"
                      onClick={(e) => {
                        e.stopPropagation();
                        startRename(file);
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    {files.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/15"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteFile(file.id);
                        }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          ))}

          {isAdding && (
            <div className="flex items-center gap-2 px-3 py-1.5 border-l-2 border-transparent">
              <File className="w-3.5 h-3.5 text-accent" />
              <Input
                ref={inputRef}
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAddFile();
                  if (e.key === 'Escape') setIsAdding(false);
                }}
                onBlur={() => {
                  if (newFileName.trim()) handleAddFile();
                  else setIsAdding(false);
                }}
                placeholder={`file.${getLanguageConfig(language).extension}`}
                className="h-6 py-0.5 px-1.5 text-xs bg-card border-border text-foreground rounded font-sans"
                autoFocus
              />
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

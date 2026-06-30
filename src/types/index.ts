// Core type definitions for CodeCraft

export type Language =
  | 'python'
  | 'javascript'
  | 'typescript'
  | 'c'
  | 'cpp'
  | 'rust'
  | 'go'
  | 'php'
  | 'ruby'
  | 'lua'
  | 'sql'
  | 'r'
  | 'zig';

export interface ProjectFile {
  id: string;
  name: string;
  content: string;
  language: Language;
  isEntryPoint: boolean;
}

export interface Project {
  id: string;
  name: string;
  language: Language;
  files: ProjectFile[];
  activeFileId: string;
  settings: EditorSettings;
  createdAt: number;
  updatedAt: number;
}

export interface EditorSettings {
  theme: 'dark' | 'light';
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  minimap: boolean;
  autoRun: boolean;
}

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  images: string[];
  exitCode: number;
  executionTime: number;
}

export interface LanguageConfig {
  id: Language;
  name: string;
  extension: string;
  monacoLanguage: string;
  engineType: 'wasm' | 'iframe' | 'api';
  loadSize: string;
  description: string;
  defaultCode: string;
  icon: string; // lucide icon name
}

export interface Runner {
  run(code: string, stdin?: string, files?: ProjectFile[]): Promise<ExecutionResult>;
  initialize?(): Promise<void>;
  isInitialized(): boolean;
  getLoadProgress?(): number;
}

export interface AIErrorExplanation {
  summary: string;
  explanation: string;
  suggestion: string;
  confidence: 'high' | 'medium' | 'low';
}
